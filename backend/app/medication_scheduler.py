
from datetime import datetime
from zoneinfo import ZoneInfo

from apscheduler.schedulers.background import BackgroundScheduler
from sqlalchemy.exc import IntegrityError

from app.database import SessionLocal
from app.models import (
    MedicationReminder,
    Notification,
    MedicationAlertLog
)


IST = ZoneInfo("Asia/Kolkata")

scheduler = BackgroundScheduler(timezone=IST)


def check_medication_reminders():

    db = SessionLocal()

    try:
        current_time = datetime.now(IST)
        current_date = current_time.date()
        current_clock = current_time.time().replace(tzinfo=None)

        reminders = (
            db.query(MedicationReminder)
            .filter(
                MedicationReminder.is_active == 1,
                MedicationReminder.start_date <= current_date
            )
            .all()
        )

        for reminder in reminders:

            if reminder.end_date and reminder.end_date < current_date:
                continue

            if reminder.reminder_time > current_clock:
                continue

            # Check whether today's alert was already sent.
            existing_log = (
                db.query(MedicationAlertLog)
                .filter(
                    MedicationAlertLog.reminder_id == reminder.reminder_id,
                    MedicationAlertLog.alert_date == current_date
                )
                .first()
            )

            if existing_log:
                continue

            try:
                # Record that today's alert is being generated.
                alert_log = MedicationAlertLog(
                    reminder_id=reminder.reminder_id,
                    alert_date=current_date
                )

                db.add(alert_log)
                db.flush()

                # Create notification for the patient.
                notification = Notification(
                    patient_id=reminder.patient_id,
                    title="Time to Take Your Medication",
                    message=(
                        f"It's time for {reminder.medication_name} "
                        f"({reminder.dosage}). "
                        f"Instructions: {reminder.instructions or 'Follow your prescribed instructions.'}"
                    ),
                    notification_type="Medication Alert"
                )

                db.add(notification)

            except IntegrityError:
                # Another scheduler instance already created today's log.
                db.rollback()
                continue

        db.commit()

    except Exception as error:
        db.rollback()
        print(f"Medication scheduler error: {error}")

    finally:
        db.close()


def start_medication_scheduler():

    if not scheduler.running:
        scheduler.add_job(
            check_medication_reminders,
            trigger="interval",
            minutes=1,
            id="medication_reminder_checker",
            replace_existing=True,
            max_instances=1
        )

        scheduler.start()
        print("Medication reminder scheduler started.")


def stop_medication_scheduler():

    if scheduler.running:
        scheduler.shutdown()
        print("Medication reminder scheduler stopped.")
