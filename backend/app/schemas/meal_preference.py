from pydantic import BaseModel
from datetime import date

class MealPreferenceCreate(BaseModel):
    user_id: int
    meal_type: str
    opted_in: bool
    meal_date: date

class MealPreferenceResponse(BaseModel):
    id: int
    user_id: int
    meal_type: str
    opted_in: bool
    meal_date: date

    class Config:
        from_attributes = True