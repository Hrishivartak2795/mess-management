from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import SessionLocal
from app.models.notification import Notification
from pydantic import BaseModel
from typing import Optional

router = APIRouter()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

class NotificationCreate(BaseModel):
    title:       str
    message:     str
    target_role: Optional[str] = "all"
    created_by:  Optional[int] = None

@router.get("/notifications")
def get_notifications(role: str = "all", db: Session = Depends(get_db)):
    query = db.query(Notification).filter(
        (Notification.target_role == "all") | (Notification.target_role == role)
    ).order_by(Notification.created_at.desc()).limit(20)
    rows = query.all()
    return [
        {
            "id":          r.id,
            "title":       r.title,
            "message":     r.message,
            "target_role": r.target_role,
            "created_at":  r.created_at.isoformat() if r.created_at else None,
        }
        for r in rows
    ]

@router.post("/notifications")
def create_notification(n: NotificationCreate, db: Session = Depends(get_db)):
    new = Notification(**n.dict())
    db.add(new)
    db.commit()
    db.refresh(new)
    return {"message": "Notification sent", "id": new.id}

@router.delete("/notifications/{notif_id}")
def delete_notification(notif_id: int, db: Session = Depends(get_db)):
    n = db.query(Notification).filter(Notification.id == notif_id).first()
    if not n:
        raise HTTPException(status_code=404, detail="Not found")
    db.delete(n)
    db.commit()
    return {"message": "Deleted"}
