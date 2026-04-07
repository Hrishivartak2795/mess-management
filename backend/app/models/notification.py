from sqlalchemy import Column, Integer, String, Text, ForeignKey, TIMESTAMP
from sqlalchemy.sql import func
from app.database import Base

class Notification(Base):
    __tablename__ = "notifications"

    id          = Column(Integer, primary_key=True, index=True)
    title       = Column(String(200), nullable=False)
    message     = Column(Text, nullable=False)
    target_role = Column(String(50), default="all")
    created_by  = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at  = Column(TIMESTAMP, server_default=func.now())
