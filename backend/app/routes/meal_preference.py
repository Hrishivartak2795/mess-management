from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import SessionLocal
from app.models.meal_preference import MealPreference
from app.schemas.meal_preference import MealPreferenceCreate, MealPreferenceResponse

router = APIRouter()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.post("/submit-preference", response_model=MealPreferenceResponse)
def submit_preference(pref: MealPreferenceCreate, db: Session = Depends(get_db)):
    existing = db.query(MealPreference).filter(
        MealPreference.user_id   == pref.user_id,
        MealPreference.meal_type == pref.meal_type,
        MealPreference.meal_date == pref.meal_date
    ).first()
    if existing:
        existing.opted_in = pref.opted_in
        db.commit()
        db.refresh(existing)
        return existing
    db_pref = MealPreference(**pref.dict())
    db.add(db_pref)
    db.commit()
    db.refresh(db_pref)
    return db_pref

@router.get("/calculate-demand/{meal_date}")
def calculate_demand(meal_date: str, db: Session = Depends(get_db)):
    demand = (
        db.query(MealPreference.meal_type, func.count(MealPreference.id).label("total"))
        .filter(MealPreference.opted_in == True, MealPreference.meal_date == meal_date)
        .group_by(MealPreference.meal_type)
        .all()
    )
    return {"date": meal_date, "demand": {meal: count for meal, count in demand}}

@router.get("/meal-history/{user_id}")
def meal_history(user_id: int, db: Session = Depends(get_db)):
    rows = (
        db.query(MealPreference)
        .filter(MealPreference.user_id == user_id)
        .order_by(MealPreference.meal_date.desc())
        .limit(30)
        .all()
    )
    return [
        {
            "id":        r.id,
            "meal_date": r.meal_date.isoformat(),
            "meal_type": r.meal_type,
            "opted_in":  r.opted_in,
        }
        for r in rows
    ]
