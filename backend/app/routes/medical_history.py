
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import MedicalHistory
from app.schemas import (
    MedicalHistoryCreate,
    MedicalHistoryUpdate,
    MedicalHistoryResponse
)
from app.security import get_current_patient_id


router = APIRouter(
    prefix="/medical-history",
    tags=["Medical History"]
)


# Add Medical History
@router.post(
    "/",
    response_model=MedicalHistoryResponse,
    status_code=status.HTTP_201_CREATED
)
def create_medical_history(
    history_data: MedicalHistoryCreate,
    patient_id: int = Depends(get_current_patient_id),
    db: Session = Depends(get_db)
):
    new_history = MedicalHistory(
        patient_id=patient_id,
        **history_data.model_dump()
    )

    db.add(new_history)
    db.commit()
    db.refresh(new_history)

    return new_history


# View Medical History
@router.get(
    "/",
    response_model=list[MedicalHistoryResponse]
)
def get_medical_history(
    patient_id: int = Depends(get_current_patient_id),
    db: Session = Depends(get_db)
):
    history_records = (
        db.query(MedicalHistory)
        .filter(MedicalHistory.patient_id == patient_id)
        .order_by(MedicalHistory.created_at.desc())
        .all()
    )

    return history_records


# Update Medical History
@router.put(
    "/{history_id}",
    response_model=MedicalHistoryResponse
)
def update_medical_history(
    history_id: int,
    history_data: MedicalHistoryUpdate,
    patient_id: int = Depends(get_current_patient_id),
    db: Session = Depends(get_db)
):
    history = (
        db.query(MedicalHistory)
        .filter(
            MedicalHistory.history_id == history_id,
            MedicalHistory.patient_id == patient_id
        )
        .first()
    )

    if not history:
        raise HTTPException(
            status_code=404,
            detail="Medical history record not found"
        )

    update_data = history_data.model_dump(exclude_unset=True)

    for key, value in update_data.items():
        setattr(history, key, value)

    db.commit()
    db.refresh(history)

    return history


# Delete Medical History
@router.delete("/{history_id}")
def delete_medical_history(
    history_id: int,
    patient_id: int = Depends(get_current_patient_id),
    db: Session = Depends(get_db)
):
    history = (
        db.query(MedicalHistory)
        .filter(
            MedicalHistory.history_id == history_id,
            MedicalHistory.patient_id == patient_id
        )
        .first()
    )

    if not history:
        raise HTTPException(
            status_code=404,
            detail="Medical history record not found"
        )

    db.delete(history)
    db.commit()

    return {
        "message": "Medical history deleted successfully",
        "history_id": history_id
    }
