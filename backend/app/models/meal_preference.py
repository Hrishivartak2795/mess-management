from sqlalchemy import Column, Integer, String, ForeignKey, Boolean, Date
from sqlalchemy.orm import relationship
from app.database import Base
from datetime import date

class MealPreference(Base):
    __tablename__ = "meal_preferences"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    meal_type = Column(String(50))
    opted_in = Column(Boolean, default=True)
    meal_date = Column(Date, default=date.today)

    user = relationship("User")