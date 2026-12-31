
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import MedicationReminder, Notification
from app.schemas import (
    MedicationReminderCreate,
    MedicationReminderUpdate,
    MedicationReminderResponse
)
from app.security import get_current_patient_id


router = APIRouter(
    prefix="/medication-reminders",
    tags=["Medication Reminders"]
)


# -----------------------------------
# Add Medication Reminder
# -----------------------------------

@router.post(
    "/",
    response_model=MedicationReminderResponse,
    status_code=status.HTTP_201_CREATED
)
def create_medication_reminder(
    reminder_data: MedicationReminderCreate,
    patient_id: int = Depends(get_current_patient_id),
    db: Session = Depends(get_db)
):

    new_reminder = MedicationReminder(
        patient_id=patient_id,
        **reminder_data.model_dump()
    )

    db.add(new_reminder)
    db.flush()

    new_notification = Notification(
        patient_id=patient_id,
        title="Medication Reminder Created",
        message=(
            f"Your medication reminder for "
            f"{new_reminder.medication_name} has been created successfully."
        ),
        notification_type="Medication"
    )

    db.add(new_notification)

    db.commit()
    db.refresh(new_reminder)

    return new_reminder


# -----------------------------------
# View Medication Reminders
# -----------------------------------

@router.get(
    "/",
    response_model=list[MedicationReminderResponse]
)
def get_medication_reminders(
    patient_id: int = Depends(get_current_patient_id),
    db: Session = Depends(get_db)
):

    reminders = (
        db.query(MedicationReminder)
        .filter(MedicationReminder.patient_id == patient_id)
        .order_by(MedicationReminder.reminder_id.desc())
        .all()
    )

    return reminders


# -----------------------------------
# Update Medication Reminder
# -----------------------------------

@router.put(
    "/{reminder_id}",
    response_model=MedicationReminderResponse
)
def update_medication_reminder(
    reminder_id: int,
    reminder_data: MedicationReminderUpdate,
    patient_id: int = Depends(get_current_patient_id),
    db: Session = Depends(get_db)
):

    reminder = (
        db.query(MedicationReminder)
        .filter(
            MedicationReminder.reminder_id == reminder_id,
            MedicationReminder.patient_id == patient_id
        )
        .first()
    )

    if not reminder:
        raise HTTPException(
            status_code=404,
            detail="Medication reminder not found"
        )

    update_data = reminder_data.model_dump(exclude_unset=True)

    has_changes = any(
        getattr(reminder, key) != value
        for key, value in update_data.items()
    )

    for key, value in update_data.items():
        setattr(reminder, key, value)

    if has_changes:

        new_notification = Notification(
            patient_id=patient_id,
            title="Medication Reminder Updated",
            message=(
                f"Your medication reminder for "
                f"{reminder.medication_name} has been updated successfully."
            ),
            notification_type="Medication"
        )

        db.add(new_notification)

    db.commit()
    db.refresh(reminder)

    return reminder


# -----------------------------------
# Delete Medication Reminder
# -----------------------------------

@router.delete("/{reminder_id}")
def delete_medication_reminder(
    reminder_id: int,
    patient_id: int = Depends(get_current_patient_id),
    db: Session = Depends(get_db)
):

    reminder = (
        db.query(MedicationReminder)
        .filter(
            MedicationReminder.reminder_id == reminder_id,
            MedicationReminder.patient_id == patient_id
        )
        .first()
    )

    if not reminder:
        raise HTTPException(
            status_code=404,
            detail="Medication reminder not found"
        )

    medication_name = reminder.medication_name

    new_notification = Notification(
        patient_id=patient_id,
        title="Medication Reminder Deleted",
        message=(
            f"Your medication reminder for "
            f"{medication_name} has been deleted."
        ),
        notification_type="Medication"
    )

    db.add(new_notification)
    db.delete(reminder)

    db.commit()

    return {
        "message": "Medication reminder deleted successfully",
        "reminder_id": reminder_id
    }
