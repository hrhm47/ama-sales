from sqlalchemy import create_engine, Column, Integer, String, DateTime, Float
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from datetime import datetime

DATABASE_URL = "sqlite:///./orders.db"

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

class Ticket(Base):
    __tablename__ = "tickets"

    id = Column(Integer, primary_key=True, index=True)
    customer_name = Column(String, index=True)
    items = Column(String) # JSON list of dicts: [{"sku":..., "name":..., "qty":..., "image":...}]
    priority = Column(String)  # Standard, RUSH
    status = Column(String, default="NEW")  # NEW, PROCESSING, PENDING_REVIEW, COMPLETED
    total_weight = Column(Float, default=0.0)
    created_by = Column(String)
    history_log = Column(String, default="[]")  # JSON string of list of dicts
    created_at = Column(DateTime, default=datetime.utcnow)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
