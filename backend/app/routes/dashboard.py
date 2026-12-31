
from datetime import date

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.security import get_current_patient_id

from app.models import (
    Appointment,
    MedicalReport,
    MedicalHistory,
    MedicationReminder
)


router = APIRouter(
    prefix="/dashboard",
    tags=["Patient Dashboard"]
)


@router.get("/summary")
def get_dashboard_summary(
    patient_id: int = Depends(get_current_patient_id),
    db: Session = Depends(get_db)
):

    # Appointment information
    total_appointments = db.query(Appointment).filter(
        Appointment.patient_id == patient_id
    ).count()

    upcoming_appointments = db.query(Appointment).filter(
        Appointment.patient_id == patient_id,
        Appointment.appointment_date >= date.today(),
        Appointment.status == "Scheduled"
    ).count()

    # Medical report information
    total_reports = db.query(MedicalReport).filter(
        MedicalReport.patient_id == patient_id
    ).count()

    processed_reports = db.query(MedicalReport).filter(
        MedicalReport.patient_id == patient_id,
        MedicalReport.processing_status == "Processed"
    ).count()

    # Medical history information
    total_medical_history = db.query(MedicalHistory).filter(
        MedicalHistory.patient_id == patient_id
    ).count()

    # Medication reminder information
    active_reminders = db.query(MedicationReminder).filter(
        MedicationReminder.patient_id == patient_id,
        MedicationReminder.is_active == 1
    ).count()

    return {
        "patient_id": patient_id,
        "dashboard": {
            "total_appointments": total_appointments,
            "upcoming_appointments": upcoming_appointments,
            "total_medical_reports": total_reports,
            "processed_medical_reports": processed_reports,
            "total_medical_history_records": total_medical_history,
            "active_medication_reminders": active_reminders
        }
    }
