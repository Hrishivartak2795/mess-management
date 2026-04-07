from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import date, timedelta
from app.database import SessionLocal
from app.models.weekly_menu import WeeklyMenu
from app.schemas.weekly_menu import MenuCreate, MenuResponse

router = APIRouter()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def get_week_range(ref: date):
    """Return Monday–Sunday for the week containing ref date."""
    monday = ref - timedelta(days=ref.weekday())
    sunday = monday + timedelta(days=6)
    return monday, sunday


# ── GET week menu ──────────────────────────────────────────────
# Returns all menu entries for the week containing `ref_date`.
# Default: current week.
@router.get("/menu/week")
def get_week_menu(ref_date: str = None, db: Session = Depends(get_db)):
    try:
        ref = date.fromisoformat(ref_date) if ref_date else date.today()
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid date format. Use YYYY-MM-DD.")

    monday, sunday = get_week_range(ref)

    entries = (
        db.query(WeeklyMenu)
        .filter(WeeklyMenu.meal_date >= monday, WeeklyMenu.meal_date <= sunday)
        .order_by(WeeklyMenu.meal_date, WeeklyMenu.meal_type)
        .all()
    )

    return {
        "week_start": monday.isoformat(),
        "week_end":   sunday.isoformat(),
        "menu": [
            {
                "id":         e.id,
                "meal_date":  e.meal_date.isoformat(),
                "meal_type":  e.meal_type,
                "items":      e.items,
                "created_by": e.created_by,
                "updated_at": e.updated_at.isoformat() if e.updated_at else None,
            }
            for e in entries
        ]
    }


# ── GET single day menu ────────────────────────────────────────
@router.get("/menu/day/{meal_date}")
def get_day_menu(meal_date: str, db: Session = Depends(get_db)):
    try:
        d = date.fromisoformat(meal_date)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid date format.")

    entries = (
        db.query(WeeklyMenu)
        .filter(WeeklyMenu.meal_date == d)
        .order_by(WeeklyMenu.meal_type)
        .all()
    )

    return {
        "date": meal_date,
        "menu": [
            {
                "id":        e.id,
                "meal_type": e.meal_type,
                "items":     e.items,
                "updated_at": e.updated_at.isoformat() if e.updated_at else None,
            }
            for e in entries
        ]
    }


# ── POST / upsert menu entry (manager only) ────────────────────
@router.post("/menu")
def upsert_menu(entry: MenuCreate, db: Session = Depends(get_db)):
    existing = (
        db.query(WeeklyMenu)
        .filter(
            WeeklyMenu.meal_date == entry.meal_date,
            WeeklyMenu.meal_type == entry.meal_type
        )
        .first()
    )

    if existing:
        existing.items      = entry.items
        existing.created_by = entry.created_by
        db.commit()
        db.refresh(existing)
        return {
            "message": "Menu updated",
            "id":       existing.id,
            "meal_date": existing.meal_date.isoformat(),
            "meal_type": existing.meal_type,
            "items":     existing.items,
        }

    new_entry = WeeklyMenu(
        meal_date  = entry.meal_date,
        meal_type  = entry.meal_type,
        items      = entry.items,
        created_by = entry.created_by,
    )
    db.add(new_entry)
    db.commit()
    db.refresh(new_entry)

    return {
        "message":  "Menu created",
        "id":        new_entry.id,
        "meal_date": new_entry.meal_date.isoformat(),
        "meal_type": new_entry.meal_type,
        "items":     new_entry.items,
    }


# ── DELETE menu entry (manager/admin only) ─────────────────────
@router.delete("/menu/{menu_id}")
def delete_menu_entry(menu_id: int, db: Session = Depends(get_db)):
    entry = db.query(WeeklyMenu).filter(WeeklyMenu.id == menu_id).first()
    if not entry:
        raise HTTPException(status_code=404, detail="Menu entry not found")
    db.delete(entry)
    db.commit()
    return {"message": "Menu entry deleted"}
