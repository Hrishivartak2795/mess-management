from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import SessionLocal
from app.models.inventory import Inventory
from pydantic import BaseModel
from typing import Optional

router = APIRouter()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

class InventoryUpdate(BaseModel):
    quantity: float

class InventoryCreate(BaseModel):
    item_name:     str
    quantity:      float
    unit:          str
    min_threshold: float

class InventoryEdit(BaseModel):
    quantity:      Optional[float] = None
    min_threshold: Optional[float] = None
    unit:          Optional[str]   = None

@router.get("/inventory")
def get_inventory(db: Session = Depends(get_db)):
    items = db.query(Inventory).order_by(Inventory.item_name).all()
    return [
        {
            "id":            i.id,
            "item_name":     i.item_name,
            "quantity":      float(i.quantity),
            "unit":          i.unit,
            "min_threshold": float(i.min_threshold),
            "low_stock":     float(i.quantity) <= float(i.min_threshold),
            "updated_at":    i.updated_at.isoformat() if i.updated_at else None,
        }
        for i in items
    ]

@router.post("/inventory")
def add_item(item: InventoryCreate, db: Session = Depends(get_db)):
    existing = db.query(Inventory).filter(Inventory.item_name == item.item_name).first()
    if existing:
        raise HTTPException(status_code=400, detail="Item already exists")
    new = Inventory(**item.dict())
    db.add(new)
    db.commit()
    db.refresh(new)
    return {"message": "Item added", "id": new.id}

@router.patch("/inventory/{item_id}")
def update_item(item_id: int, data: InventoryEdit, db: Session = Depends(get_db)):
    item = db.query(Inventory).filter(Inventory.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    if data.quantity      is not None: item.quantity      = data.quantity
    if data.min_threshold is not None: item.min_threshold = data.min_threshold
    if data.unit          is not None: item.unit          = data.unit
    db.commit()
    db.refresh(item)
    return {"message": "Updated", "id": item.id}

@router.delete("/inventory/{item_id}")
def delete_item(item_id: int, db: Session = Depends(get_db)):
    item = db.query(Inventory).filter(Inventory.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    db.delete(item)
    db.commit()
    return {"message": "Deleted"}

@router.get("/inventory/alerts")
def low_stock_alerts(db: Session = Depends(get_db)):
    items = db.query(Inventory).all()
    alerts = [
        {
            "id":            i.id,
            "item_name":     i.item_name,
            "quantity":      float(i.quantity),
            "unit":          i.unit,
            "min_threshold": float(i.min_threshold),
        }
        for i in items if float(i.quantity) <= float(i.min_threshold)
    ]
    return {"alerts": alerts, "count": len(alerts)}
