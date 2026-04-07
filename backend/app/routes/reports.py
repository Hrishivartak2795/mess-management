from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from datetime import date, timedelta
from app.database import SessionLocal
from app.models.user import User
from app.models.meal_preference import MealPreference
from app.models.meal_feedback import MealFeedback
from app.models.inventory import Inventory

router = APIRouter()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

COST_PER_PERSON = {
    "breakfast": 35,
    "lunch":     65,
    "dinner":    55,
}

# ── SYSTEM OVERVIEW ────────────────────────────────────────────
@router.get("/reports/overview")
def get_overview(db: Session = Depends(get_db)):
    today = date.today()

    total_students = db.query(User).filter(User.role == "student").count()
    total_managers = db.query(User).filter(User.role == "manager").count()
    total_inventory_staff = db.query(User).filter(User.role == "inventory").count()

    meals_today = db.query(MealPreference).filter(
        MealPreference.meal_date == today,
        MealPreference.opted_in == True
    ).count()

    total_prefs = db.query(MealPreference).count()
    total_feedback = db.query(MealFeedback).count()

    avg_rating = db.query(func.avg(MealFeedback.rating)).scalar()
    avg_rating = round(float(avg_rating), 1) if avg_rating else 0.0

    low_stock = db.query(Inventory).all()
    low_stock_count = sum(1 for i in low_stock if float(i.quantity) <= float(i.min_threshold))

    return {
        "total_students":        total_students,
        "total_managers":        total_managers,
        "total_inventory_staff": total_inventory_staff,
        "meals_today":           meals_today,
        "total_preferences":     total_prefs,
        "total_feedback":        total_feedback,
        "avg_rating":            avg_rating,
        "low_stock_count":       low_stock_count,
    }


# ── DEMAND TREND (last N days) ─────────────────────────────────
@router.get("/reports/demand-trend")
def demand_trend(days: int = 30, db: Session = Depends(get_db)):
    today = date.today()
    start = today - timedelta(days=days - 1)

    rows = (
        db.query(
            MealPreference.meal_date,
            MealPreference.meal_type,
            func.sum(MealPreference.opted_in).label("count")
        )
        .filter(
            MealPreference.meal_date >= start,
            MealPreference.meal_date <= today,
            MealPreference.opted_in == True
        )
        .group_by(MealPreference.meal_date, MealPreference.meal_type)
        .order_by(MealPreference.meal_date)
        .all()
    )

    # Build date-keyed structure
    data = {}
    for row in rows:
        d = row.meal_date.isoformat()
        if d not in data:
            data[d] = {"date": d, "breakfast": 0, "lunch": 0, "dinner": 0}
        data[d][row.meal_type] = int(row.count)

    # Fill missing dates with zeros
    result = []
    for i in range(days):
        d = (start + timedelta(days=i)).isoformat()
        result.append(data.get(d, {"date": d, "breakfast": 0, "lunch": 0, "dinner": 0}))

    return {"days": days, "trend": result}


# ── FEEDBACK ANALYTICS ─────────────────────────────────────────
@router.get("/reports/feedback-analytics")
def feedback_analytics(db: Session = Depends(get_db)):
    rows = (
        db.query(
            MealFeedback.meal_type,
            func.avg(MealFeedback.rating).label("avg_rating"),
            func.count(MealFeedback.id).label("total"),
            func.sum(func.IF(MealFeedback.rating == 5, 1, 0)).label("five_star"),
            func.sum(func.IF(MealFeedback.rating == 4, 1, 0)).label("four_star"),
            func.sum(func.IF(MealFeedback.rating == 3, 1, 0)).label("three_star"),
            func.sum(func.IF(MealFeedback.rating == 2, 1, 0)).label("two_star"),
            func.sum(func.IF(MealFeedback.rating == 1, 1, 0)).label("one_star"),
        )
        .group_by(MealFeedback.meal_type)
        .all()
    )

    return {
        row.meal_type: {
            "avg_rating": round(float(row.avg_rating), 2),
            "total":      int(row.total),
            "distribution": {
                "5": int(row.five_star  or 0),
                "4": int(row.four_star  or 0),
                "3": int(row.three_star or 0),
                "2": int(row.two_star   or 0),
                "1": int(row.one_star   or 0),
            }
        }
        for row in rows
    }


# ── TOP PARTICIPATING STUDENTS ─────────────────────────────────
@router.get("/reports/top-students")
def top_students(limit: int = 10, db: Session = Depends(get_db)):
    rows = (
        db.query(
            User.name,
            User.email,
            func.count(MealPreference.id).label("total_opted"),
        )
        .join(MealPreference, MealPreference.user_id == User.id)
        .filter(
            User.role == "student",
            MealPreference.opted_in == True
        )
        .group_by(User.id, User.name, User.email)
        .order_by(desc("total_opted"))
        .limit(limit)
        .all()
    )

    total_possible = 30 * 3  # 30 days × 3 meals

    return [
        {
            "name":         row.name,
            "email":        row.email,
            "total_opted":  int(row.total_opted),
            "participation_pct": round((int(row.total_opted) / total_possible) * 100, 1)
        }
        for row in rows
    ]


# ── COST ESTIMATION ────────────────────────────────────────────
@router.get("/reports/cost-estimate")
def cost_estimate(days: int = 7, db: Session = Depends(get_db)):
    today = date.today()
    start = today - timedelta(days=days - 1)

    rows = (
        db.query(
            MealPreference.meal_date,
            MealPreference.meal_type,
            func.sum(MealPreference.opted_in).label("count")
        )
        .filter(
            MealPreference.meal_date >= start,
            MealPreference.meal_date <= today,
            MealPreference.opted_in == True
        )
        .group_by(MealPreference.meal_date, MealPreference.meal_type)
        .all()
    )

    daily_costs = {}
    total_cost  = 0.0

    for row in rows:
        d    = row.meal_date.isoformat()
        cost = int(row.count) * COST_PER_PERSON.get(row.meal_type, 0)
        daily_costs[d] = daily_costs.get(d, 0) + cost
        total_cost += cost

    result = []
    for i in range(days):
        d = (start + timedelta(days=i)).isoformat()
        result.append({"date": d, "cost": daily_costs.get(d, 0)})

    avg_daily = round(total_cost / days, 2)

    return {
        "days":        days,
        "total_cost":  round(total_cost, 2),
        "avg_daily":   avg_daily,
        "daily":       result,
        "cost_per_person": COST_PER_PERSON,
    }


# ── MEAL POPULARITY (overall opt-in rate per meal) ─────────────
@router.get("/reports/meal-popularity")
def meal_popularity(db: Session = Depends(get_db)):
    rows = (
        db.query(
            MealPreference.meal_type,
            func.count(MealPreference.id).label("total"),
            func.sum(MealPreference.opted_in).label("opted_in"),
        )
        .group_by(MealPreference.meal_type)
        .all()
    )

    return [
        {
            "meal_type":   row.meal_type,
            "total":       int(row.total),
            "opted_in":    int(row.opted_in or 0),
            "opt_in_rate": round((int(row.opted_in or 0) / int(row.total)) * 100, 1) if row.total else 0
        }
        for row in rows
    ]
