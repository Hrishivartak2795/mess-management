from sqlalchemy import Column, Integer, String, Date, Text, ForeignKey, TIMESTAMP
from sqlalchemy.sql import func
from app.database import Base

class WeeklyMenu(Base):
    __tablename__ = "weekly_menu"

    id         = Column(Integer, primary_key=True, index=True)
    meal_date  = Column(Date, nullable=False)
    meal_type  = Column(String(50), nullable=False)   # breakfast / lunch / dinner
    items      = Column(Text, nullable=False)          # comma-separated dish names
    created_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    updated_at = Column(TIMESTAMP, server_default=func.now(), onupdate=func.now())
