from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import date
from app.database import SessionLocal
from app.models.meal_feedback import MealFeedback
from pydantic import BaseModel
from typing import Optional

router = APIRouter()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

class FeedbackCreate(BaseModel):
    user_id:   int
    meal_date: date
    meal_type: str
    rating:    int   # 1-5
    comment:   Optional[str] = None

@router.post("/feedback")
def submit_feedback(fb: FeedbackCreate, db: Session = Depends(get_db)):
    if not 1 <= fb.rating <= 5:
        raise HTTPException(status_code=400, detail="Rating must be between 1 and 5")

    existing = db.query(MealFeedback).filter(
        MealFeedback.user_id   == fb.user_id,
        MealFeedback.meal_date == fb.meal_date,
        MealFeedback.meal_type == fb.meal_type,
    ).first()

    if existing:
        existing.rating  = fb.rating
        existing.comment = fb.comment
        db.commit()
        db.refresh(existing)
        return {"message": "Feedback updated", "id": existing.id}

    new = MealFeedback(**fb.dict())
    db.add(new)
    db.commit()
    db.refresh(new)
    return {"message": "Feedback submitted", "id": new.id}


@router.get("/feedback/summary/{meal_date}")
def get_feedback_summary(meal_date: str, db: Session = Depends(get_db)):
    try:
        d = date.fromisoformat(meal_date)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid date")

    rows = (
        db.query(
            MealFeedback.meal_type,
            func.avg(MealFeedback.rating).label("avg_rating"),
            func.count(MealFeedback.id).label("count"),
        )
        .filter(MealFeedback.meal_date == d)
        .group_by(MealFeedback.meal_type)
        .all()
    )

    return {
        "date": meal_date,
        "summary": {
            row.meal_type: {
                "avg_rating": round(float(row.avg_rating), 1),
                "count": row.count,
            }
            for row in rows
        }
    }


@router.get("/feedback/weekly-report")
def weekly_report(db: Session = Depends(get_db)):
    rows = (
        db.query(
            MealFeedback.meal_type,
            func.avg(MealFeedback.rating).label("avg_rating"),
            func.count(MealFeedback.id).label("total_feedback"),
        )
        .group_by(MealFeedback.meal_type)
        .all()
    )
    return {
        row.meal_type: {
            "avg_rating": round(float(row.avg_rating), 1),
            "total_feedback": row.total_feedback,
        }
        for row in rows
    }


@router.get("/feedback/history/{user_id}")
def user_feedback_history(user_id: int, db: Session = Depends(get_db)):
    rows = (
        db.query(MealFeedback)
        .filter(MealFeedback.user_id == user_id)
        .order_by(MealFeedback.meal_date.desc())
        .limit(30)
        .all()
    )
    return [
        {
            "id":        r.id,
            "meal_date": r.meal_date.isoformat(),
            "meal_type": r.meal_type,
            "rating":    r.rating,
            "comment":   r.comment,
        }
        for r in rows
    ]
