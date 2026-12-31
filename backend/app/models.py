
from sqlalchemy import (
    Column,
    Integer,
    String,
    Date,
    Time,
    TIMESTAMP,
    Text,
    ForeignKey,
    UniqueConstraint,
    text
)

from app.database import Base


# -----------------------------------
# Patient Model
# -----------------------------------

class Patient(Base):
    __tablename__ = "patients"

    patient_id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    full_name = Column(String(100), nullable=False)
    email = Column(String(150), unique=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    phone = Column(String(15), nullable=True)
    date_of_birth = Column(Date, nullable=True)
    gender = Column(String(20), nullable=True)

    created_at = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))


# -----------------------------------
# Medical Report Model
# -----------------------------------

class MedicalReport(Base):
    __tablename__ = "medical_reports"

    report_id = Column(Integer, primary_key=True, index=True, autoincrement=True)

    patient_id = Column(
        Integer,
        ForeignKey("patients.patient_id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    file_name = Column(String(255), nullable=False)
    file_path = Column(String(500), nullable=False)
    report_type = Column(String(100), nullable=True)
    extracted_text = Column(Text, nullable=True)
    ai_summary = Column(Text, nullable=True)

    upload_date = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))

    processing_status = Column(
        String(20),
        nullable=False,
        server_default=text("'Pending'")
    )


# -----------------------------------
# Appointment Model
# -----------------------------------

class Appointment(Base):
    __tablename__ = "appointments"

    appointment_id = Column(Integer, primary_key=True, index=True, autoincrement=True)

    patient_id = Column(
        Integer,
        ForeignKey("patients.patient_id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    doctor_name = Column(String(100), nullable=False)
    appointment_date = Column(Date, nullable=False)
    appointment_time = Column(Time, nullable=False)
    reason = Column(String(255), nullable=True)

    status = Column(
        String(20),
        nullable=True,
        server_default=text("'Scheduled'")
    )

    created_at = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))


# -----------------------------------
# Medical History Model
# -----------------------------------

class MedicalHistory(Base):
    __tablename__ = "medical_history"

    history_id = Column(Integer, primary_key=True, index=True, autoincrement=True)

    patient_id = Column(
        Integer,
        ForeignKey("patients.patient_id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    condition_name = Column(String(150), nullable=True)
    diagnosis_date = Column(Date, nullable=True)
    treatment = Column(Text, nullable=True)
    allergies = Column(Text, nullable=True)
    notes = Column(Text, nullable=True)

    created_at = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))


# -----------------------------------
# Medication Reminder Model
# -----------------------------------

class MedicationReminder(Base):
    __tablename__ = "medication_reminders"

    reminder_id = Column(Integer, primary_key=True, index=True, autoincrement=True)

    patient_id = Column(
        Integer,
        ForeignKey("patients.patient_id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    medication_name = Column(String(150), nullable=False)
    dosage = Column(String(100), nullable=False)
    reminder_time = Column(Time, nullable=False)
    start_date = Column(Date, nullable=False)
    end_date = Column(Date, nullable=True)
    instructions = Column(Text, nullable=True)

    is_active = Column(
        Integer,
        nullable=True,
        server_default=text("1")
    )

    created_at = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))


# -----------------------------------
# Notification Model
# -----------------------------------

class Notification(Base):
    __tablename__ = "notifications"

    notification_id = Column(Integer, primary_key=True, index=True, autoincrement=True)

    patient_id = Column(
        Integer,
        ForeignKey("patients.patient_id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    title = Column(String(150), nullable=False)
    message = Column(Text, nullable=False)

    notification_type = Column(
        String(50),
        nullable=False,
        server_default=text("'General'")
    )

    is_read = Column(
        Integer,
        nullable=False,
        server_default=text("0")
    )

    created_at = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))


# -----------------------------------
# Medication Alert Log Model
# -----------------------------------

class MedicationAlertLog(Base):
    __tablename__ = "medication_alert_logs"

    __table_args__ = (
        UniqueConstraint(
            "reminder_id",
            "alert_date",
            name="uq_medication_reminder_alert_date"
        ),
    )

    log_id = Column(Integer, primary_key=True, index=True, autoincrement=True)

    reminder_id = Column(
        Integer,
        ForeignKey("medication_reminders.reminder_id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    alert_date = Column(Date, nullable=False)

    sent_at = Column(
        TIMESTAMP,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )
