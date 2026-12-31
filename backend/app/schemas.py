
from datetime import date, datetime, time
from typing import Optional

from pydantic import BaseModel, Field


# -----------------------------------
# Patient Schemas
# -----------------------------------

class PatientCreate(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=100)
    email: str = Field(..., min_length=5, max_length=150)
    password: str = Field(..., min_length=8)
    phone: Optional[str] = Field(default=None, max_length=15)
    date_of_birth: Optional[date] = None
    gender: Optional[str] = Field(default=None, max_length=20)


class PatientResponse(BaseModel):
    patient_id: int
    full_name: str
    email: str
    phone: Optional[str] = None
    date_of_birth: Optional[date] = None
    gender: Optional[str] = None

    class Config:
        from_attributes = True


class PatientLogin(BaseModel):
    email: str = Field(..., min_length=5, max_length=150)
    password: str = Field(..., min_length=8)


class PatientUpdate(BaseModel):
    full_name: Optional[str] = Field(
        default=None,
        min_length=2,
        max_length=100
    )
    phone: Optional[str] = Field(default=None, max_length=15)
    date_of_birth: Optional[date] = None
    gender: Optional[str] = Field(default=None, max_length=20)


# -----------------------------------
# Medical Report Schemas
# -----------------------------------

class MedicalReportResponse(BaseModel):
    report_id: int
    patient_id: int
    file_name: str
    file_path: str
    report_type: Optional[str] = None
    extracted_text: Optional[str] = None
    ai_summary: Optional[str] = None
    upload_date: Optional[datetime] = None
    processing_status: str

    class Config:
        from_attributes = True


# -----------------------------------
# Appointment Schemas
# -----------------------------------

class AppointmentCreate(BaseModel):
    doctor_name: str = Field(..., min_length=2, max_length=100)
    appointment_date: date
    appointment_time: time
    reason: Optional[str] = Field(default=None, max_length=255)


class AppointmentUpdate(BaseModel):
    doctor_name: Optional[str] = Field(
        default=None,
        min_length=2,
        max_length=100
    )
    appointment_date: Optional[date] = None
    appointment_time: Optional[time] = None
    reason: Optional[str] = Field(default=None, max_length=255)


class AppointmentResponse(BaseModel):
    appointment_id: int
    patient_id: int
    doctor_name: str
    appointment_date: date
    appointment_time: time
    reason: Optional[str] = None
    status: Optional[str] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# -----------------------------------
# Medical History Schemas
# -----------------------------------

class MedicalHistoryCreate(BaseModel):
    condition_name: Optional[str] = Field(default=None, max_length=150)
    diagnosis_date: Optional[date] = None
    treatment: Optional[str] = None
    allergies: Optional[str] = None
    notes: Optional[str] = None


class MedicalHistoryUpdate(BaseModel):
    condition_name: Optional[str] = Field(default=None, max_length=150)
    diagnosis_date: Optional[date] = None
    treatment: Optional[str] = None
    allergies: Optional[str] = None
    notes: Optional[str] = None


class MedicalHistoryResponse(BaseModel):
    history_id: int
    patient_id: int
    condition_name: Optional[str] = None
    diagnosis_date: Optional[date] = None
    treatment: Optional[str] = None
    allergies: Optional[str] = None
    notes: Optional[str] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# -----------------------------------
# Medication Reminder Schemas
# -----------------------------------

class MedicationReminderCreate(BaseModel):
    medication_name: str = Field(..., max_length=150)
    dosage: str = Field(..., max_length=100)
    reminder_time: time
    start_date: date
    end_date: Optional[date] = None
    instructions: Optional[str] = None


class MedicationReminderUpdate(BaseModel):
    medication_name: Optional[str] = Field(default=None, max_length=150)
    dosage: Optional[str] = Field(default=None, max_length=100)
    reminder_time: Optional[time] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    instructions: Optional[str] = None
    is_active: Optional[bool] = None


class MedicationReminderResponse(BaseModel):
    reminder_id: int
    patient_id: int
    medication_name: str
    dosage: str
    reminder_time: time
    start_date: date
    end_date: Optional[date] = None
    instructions: Optional[str] = None
    is_active: Optional[int] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True
# -----------------------------------
# Notification Schemas
# -----------------------------------

class NotificationCreate(BaseModel):
    title: str = Field(..., min_length=2, max_length=150)
    message: str
    notification_type: str = Field(
        default="General",
        max_length=50
    )


class NotificationResponse(BaseModel):
    notification_id: int
    patient_id: int
    title: str
    message: str
    notification_type: str
    is_read: int
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True