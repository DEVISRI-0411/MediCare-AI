
from datetime import date

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Appointment, Notification
from app.schemas import (
    AppointmentCreate,
    AppointmentUpdate,
    AppointmentResponse
)
from app.security import get_current_patient_id


router = APIRouter(
    prefix="/appointments",
    tags=["Appointments"]
)


# -----------------------------------
# Book a New Appointment
# -----------------------------------

@router.post(
    "/",
    response_model=AppointmentResponse,
    status_code=status.HTTP_201_CREATED
)
def book_appointment(
    appointment_data: AppointmentCreate,
    patient_id: int = Depends(get_current_patient_id),
    db: Session = Depends(get_db)
):

    if appointment_data.appointment_date < date.today():
        raise HTTPException(
            status_code=400,
            detail="Appointment date cannot be in the past"
        )

    new_appointment = Appointment(
        patient_id=patient_id,
        doctor_name=appointment_data.doctor_name,
        appointment_date=appointment_data.appointment_date,
        appointment_time=appointment_data.appointment_time,
        reason=appointment_data.reason
    )

    db.add(new_appointment)
    db.flush()

    new_notification = Notification(
        patient_id=patient_id,
        title="Appointment Booked Successfully",
        message=(
            f"Your appointment with "
            f"{appointment_data.doctor_name} has been booked for "
            f"{appointment_data.appointment_date} at "
            f"{appointment_data.appointment_time}."
        ),
        notification_type="Appointment"
    )

    db.add(new_notification)

    db.commit()
    db.refresh(new_appointment)

    return new_appointment


# -----------------------------------
# View Patient Appointments
# -----------------------------------

@router.get(
    "/",
    response_model=list[AppointmentResponse]
)
def get_appointments(
    patient_id: int = Depends(get_current_patient_id),
    db: Session = Depends(get_db)
):

    appointments = (
        db.query(Appointment)
        .filter(Appointment.patient_id == patient_id)
        .order_by(Appointment.appointment_date.asc())
        .all()
    )

    return appointments


# -----------------------------------
# Update an Appointment
# -----------------------------------

@router.put(
    "/{appointment_id}",
    response_model=AppointmentResponse
)
def update_appointment(
    appointment_id: int,
    appointment_data: AppointmentUpdate,
    patient_id: int = Depends(get_current_patient_id),
    db: Session = Depends(get_db)
):

    appointment = (
        db.query(Appointment)
        .filter(
            Appointment.appointment_id == appointment_id,
            Appointment.patient_id == patient_id
        )
        .first()
    )

    if not appointment:
        raise HTTPException(
            status_code=404,
            detail="Appointment not found"
        )

    update_data = appointment_data.model_dump(exclude_unset=True)

    if (
        "appointment_date" in update_data
        and update_data["appointment_date"] < date.today()
    ):
        raise HTTPException(
            status_code=400,
            detail="Appointment date cannot be in the past"
        )

    has_changes = any(
        getattr(appointment, key) != value
        for key, value in update_data.items()
    )

    for key, value in update_data.items():
        setattr(appointment, key, value)

    if has_changes:
        new_notification = Notification(
            patient_id=patient_id,
            title="Appointment Updated",
            message=(
                f"Your appointment with {appointment.doctor_name} "
                f"has been updated to "
                f"{appointment.appointment_date} at "
                f"{appointment.appointment_time}."
            ),
            notification_type="Appointment"
        )

        db.add(new_notification)

    db.commit()
    db.refresh(appointment)

    return appointment


# -----------------------------------
# Cancel an Appointment
# -----------------------------------

@router.delete("/{appointment_id}")
def cancel_appointment(
    appointment_id: int,
    patient_id: int = Depends(get_current_patient_id),
    db: Session = Depends(get_db)
):

    appointment = (
        db.query(Appointment)
        .filter(
            Appointment.appointment_id == appointment_id,
            Appointment.patient_id == patient_id
        )
        .first()
    )

    if not appointment:
        raise HTTPException(
            status_code=404,
            detail="Appointment not found"
        )

    if appointment.status != "Cancelled":

        appointment.status = "Cancelled"

        new_notification = Notification(
            patient_id=patient_id,
            title="Appointment Cancelled",
            message=(
                f"Your appointment with {appointment.doctor_name} "
                f"scheduled for {appointment.appointment_date} "
                f"at {appointment.appointment_time} "
                f"has been cancelled."
            ),
            notification_type="Appointment"
        )

        db.add(new_notification)

    db.commit()

    return {
        "message": "Appointment cancelled successfully",
        "appointment_id": appointment_id
    }
