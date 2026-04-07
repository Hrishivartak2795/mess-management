from sqlalchemy import Column, Integer, String, Numeric, TIMESTAMP
from sqlalchemy.sql import func
from app.database import Base

class Inventory(Base):
    __tablename__ = "inventory"

    id            = Column(Integer, primary_key=True, index=True)
    item_name     = Column(String(100), unique=True, nullable=False)
    quantity      = Column(Numeric(10, 2), nullable=False, default=0)
    unit          = Column(String(20), nullable=False)
    min_threshold = Column(Numeric(10, 2), nullable=False, default=0)
    updated_at    = Column(TIMESTAMP, server_default=func.now(), onupdate=func.now())
