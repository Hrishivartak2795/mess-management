from pydantic import BaseModel
from datetime import date, datetime
from typing import Optional

class MenuCreate(BaseModel):
    meal_date:  date
    meal_type:  str        # breakfast / lunch / dinner
    items:      str        # e.g. "Dal Tadka, Jeera Rice, Papad, Pickle"
    created_by: Optional[int] = None

class MenuResponse(BaseModel):
    id:         int
    meal_date:  date
    meal_type:  str
    items:      str
    created_by: Optional[int]
    updated_at: Optional[datetime]

    class Config:
        from_attributes = True

class WeekMenuResponse(BaseModel):
    week_start: date
    week_end:   date
    menu:       list[MenuResponse]
