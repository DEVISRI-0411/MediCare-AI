
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Patient
from app.schemas import (
    PatientCreate,
    PatientResponse,
    PatientLogin,
    PatientUpdate
)
from app.security import (
    hash_password,
    verify_password,
    create_access_token,
    get_current_patient_id
)

router = APIRouter(
    prefix="/patients",
    tags=["Patients"]
)


@router.post(
    "/register",
    response_model=PatientResponse,
    status_code=status.HTTP_201_CREATED
)
def register_patient(
    patient_data: PatientCreate,
    db: Session = Depends(get_db)
):
    # Check whether the email already exists
    existing_patient = db.query(Patient).filter(
        Patient.email == patient_data.email
    ).first()

    if existing_patient:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email is already registered"
        )

    # Hash the password
    hashed_password = hash_password(patient_data.password)

    # Create a new patient
    new_patient = Patient(
        full_name=patient_data.full_name,
        email=patient_data.email,
        password_hash=hashed_password,
        phone=patient_data.phone,
        date_of_birth=patient_data.date_of_birth,
        gender=patient_data.gender
    )

    # Save patient to MySQL
    db.add(new_patient)
    db.commit()
    db.refresh(new_patient)

    return new_patient

@router.post("/login")
def login_patient(
    login_data: PatientLogin,
    db: Session = Depends(get_db)
):
    # Find patient using email
    patient = db.query(Patient).filter(
        Patient.email == login_data.email
    ).first()

    # Check whether patient exists
    if not patient:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    # Verify password
    if not verify_password(
        login_data.password,
        patient.password_hash
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    # Generate JWT access token
    access_token = create_access_token(
        data={"sub": str(patient.patient_id)}
    )

    return {
        "message": "Login successful",
        "access_token": access_token,
        "token_type": "bearer",
        "patient": {
            "patient_id": patient.patient_id,
            "full_name": patient.full_name,
            "email": patient.email
        }
    }
@router.get("/me", response_model=PatientResponse)
def get_my_profile(
    patient_id: int = Depends(get_current_patient_id),
    db: Session = Depends(get_db)
):
    patient = db.query(Patient).filter(
        Patient.patient_id == patient_id
    ).first()

    if not patient:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Patient not found"
        )

    return patient    


@router.put("/me", response_model=PatientResponse)
def update_my_profile(
    patient_data: PatientUpdate,
    patient_id: int = Depends(get_current_patient_id),
    db: Session = Depends(get_db)
):
    patient = db.query(Patient).filter(
        Patient.patient_id == patient_id
    ).first()

    if not patient:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Patient not found"
        )

    update_data = patient_data.model_dump(exclude_unset=True)

    for key, value in update_data.items():
        setattr(patient, key, value)

    db.commit()
    db.refresh(patient)

    return patient
