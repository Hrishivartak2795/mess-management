from sqlalchemy import Column, Integer, String, Text, Date, ForeignKey, TIMESTAMP
from sqlalchemy.sql import func
from app.database import Base

class MealFeedback(Base):
    __tablename__ = "meal_feedback"

    id         = Column(Integer, primary_key=True, index=True)
    user_id    = Column(Integer, ForeignKey("users.id"), nullable=False)
    meal_date  = Column(Date, nullable=False)
    meal_type  = Column(String(50), nullable=False)
    rating     = Column(Integer, nullable=False)  # 1-5
    comment    = Column(Text, nullable=True)
    created_at = Column(TIMESTAMP, server_default=func.now())
