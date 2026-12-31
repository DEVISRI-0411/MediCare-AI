
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Notification
from app.schemas import NotificationCreate, NotificationResponse
from app.security import get_current_patient_id

router = APIRouter(
    prefix="/notifications",
    tags=["Notifications"]
)


# -----------------------------------
# Get All Notifications
# -----------------------------------

@router.get("/", response_model=list[NotificationResponse])
def get_notifications(
    db: Session = Depends(get_db),
    patient_id: int = Depends(get_current_patient_id)
):
    return (
        db.query(Notification)
        .filter(Notification.patient_id == patient_id)
        .order_by(Notification.created_at.desc())
        .all()
    )


# -----------------------------------
# Create Notification
# -----------------------------------

@router.post(
    "/",
    response_model=NotificationResponse,
    status_code=status.HTTP_201_CREATED
)
def create_notification(
    notification: NotificationCreate,
    db: Session = Depends(get_db),
    patient_id: int = Depends(get_current_patient_id)
):
    new_notification = Notification(
        patient_id=patient_id,
        title=notification.title,
        message=notification.message,
        notification_type=notification.notification_type
    )

    db.add(new_notification)
    db.commit()
    db.refresh(new_notification)

    return new_notification


# -----------------------------------
# Mark Notification as Read
# -----------------------------------

@router.put("/{notification_id}/read")
def mark_notification_read(
    notification_id: int,
    db: Session = Depends(get_db),
    patient_id: int = Depends(get_current_patient_id)
):
    notification = (
        db.query(Notification)
        .filter(
            Notification.notification_id == notification_id,
            Notification.patient_id == patient_id
        )
        .first()
    )

    if not notification:
        raise HTTPException(
            status_code=404,
            detail="Notification not found"
        )

    notification.is_read = 1
    db.commit()

    return {"message": "Notification marked as read"}


# -----------------------------------
# Mark All Notifications as Read
# -----------------------------------

@router.put("/read-all")
def mark_all_notifications_read(
    db: Session = Depends(get_db),
    patient_id: int = Depends(get_current_patient_id)
):
    db.query(Notification).filter(
        Notification.patient_id == patient_id,
        Notification.is_read == 0
    ).update(
        {"is_read": 1},
        synchronize_session=False
    )

    db.commit()

    return {"message": "All notifications marked as read"}


# -----------------------------------
# Delete Notification
# -----------------------------------

@router.delete("/{notification_id}")
def delete_notification(
    notification_id: int,
    db: Session = Depends(get_db),
    patient_id: int = Depends(get_current_patient_id)
):
    notification = (
        db.query(Notification)
        .filter(
            Notification.notification_id == notification_id,
            Notification.patient_id == patient_id
        )
        .first()
    )

    if not notification:
        raise HTTPException(
            status_code=404,
            detail="Notification not found"
        )

    db.delete(notification)
    db.commit()

    return {"message": "Notification deleted successfully"}


# -----------------------------------
# Get Unread Notification Count
# -----------------------------------

@router.get("/unread-count")
def get_unread_count(
    db: Session = Depends(get_db),
    patient_id: int = Depends(get_current_patient_id)
):
    count = db.query(Notification).filter(
        Notification.patient_id == patient_id,
        Notification.is_read == 0
    ).count()

    return {"unread_count": count}
