from fastapi import FastAPI, Depends, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List, Optional, Dict, Any
from pydantic import BaseModel
import random
import time
from datetime import datetime
import json

from models import Base, engine, Ticket, get_db, SessionLocal

# Create DB Tables
Base.metadata.create_all(bind=engine)

app = FastAPI()

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic Schemas
class Item(BaseModel):
    sku: str
    name: str
    qty: int
    image: str

class TicketCreate(BaseModel):
    customer_name: str
    items: List[Item]
    priority: str
    created_by: str

class TicketOut(TicketCreate):
    id: int
    status: str
    total_weight: float
    created_at: datetime
    history_log: Optional[str]
    items: Any # Return as JSON/List

    class Config:
        orm_mode = True

class TicketUpdateStatus(BaseModel):
    status: str
    role: str # Sales, Fulfillment, Supervisor

# Seed Database
@app.on_event("startup")
def seed_db():
    db = SessionLocal()
    if db.query(Ticket).count() == 0:
        seed_data = [
            Ticket(
                customer_name="Acme Corp", 
                items=json.dumps([
                    {"sku": "RV-BED-01", "name": "Luxury RV Bed", "qty": 1, "image": "https://images.unsplash.com/photo-1505693416388-b034680c5006?w=400&q=80"}
                ]),
                priority="RUSH", 
                status="NEW",
                total_weight=45.5,
                created_by="Sales",
                history_log=json.dumps([{"role": "System", "action": "Seeded Ticket", "timestamp": str(datetime.utcnow())}])
            ),
            Ticket(
                customer_name="Globex", 
                items=json.dumps([
                    {"sku": "TIRE-HD-X", "name": "Heavy Duty Tires", "qty": 4, "image": "https://images.unsplash.com/photo-1578844251758-2f71da64522f?w=400&q=80"},
                    {"sku": "ORG-DASH-02", "name": "Dashboard Organizer", "qty": 2, "image": "https://images.unsplash.com/photo-1583224376023-1d069b764c4c?w=400&q=80"}
                ]),
                priority="Standard", 
                status="PROCESSING",
                total_weight=120.0,
                created_by="Sales",
                history_log=json.dumps([{"role": "System", "action": "Seeded Ticket", "timestamp": str(datetime.utcnow())}])
            ),
        ]
        db.add_all(seed_data)
        db.commit()
    db.close()

# Endpoints
@app.get("/tickets", response_model=List[TicketOut])
def get_tickets(status: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(Ticket)
    if status:
        query = query.filter(Ticket.status == status)
    
    tickets = query.order_by(Ticket.created_at.desc()).all()
    # Convert JSON string to list for response
    for t in tickets:
        if isinstance(t.items, str):
            t.items = json.loads(t.items)
    return tickets

@app.post("/tickets", response_model=TicketOut)
def create_ticket(ticket: TicketCreate, db: Session = Depends(get_db)):
    initial_log = [{
        "role": ticket.created_by,
        "action": "Created Ticket",
        "timestamp": str(datetime.utcnow())
    }]
    
    # Simulate weight calc: Mock 10.0 per item unit
    total_weight = sum(item.qty * 10.0 for item in ticket.items)

    db_ticket = Ticket(
        customer_name=ticket.customer_name,
        items=json.dumps([item.dict() for item in ticket.items]),
        priority=ticket.priority,
        total_weight=total_weight,
        created_by=ticket.created_by,
        status="NEW",
        history_log=json.dumps(initial_log)
    )
    db.add(db_ticket)
    db.commit()
    db.refresh(db_ticket)
    
    # Return with parsed items
    db_ticket.items = json.loads(db_ticket.items)
    return db_ticket

@app.put("/tickets/{ticket_id}/status", response_model=TicketOut)
def update_ticket_status(ticket_id: int, status_update: TicketUpdateStatus, db: Session = Depends(get_db)):
    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    
    # Update Status
    old_status = ticket.status
    ticket.status = status_update.status
    
    # Append to History Log
    current_log = json.loads(ticket.history_log) if ticket.history_log else []
    new_entry = {
        "role": status_update.role,
        "action": f"Changed status from {old_status} to {status_update.status}",
        "timestamp": str(datetime.utcnow())
    }
    current_log.append(new_entry)
    ticket.history_log = json.dumps(current_log)

    db.commit()
    db.refresh(ticket)
    
    # Parse items for Pydantic response
    if isinstance(ticket.items, str):
        ticket.items = json.loads(ticket.items)
        
    return ticket

@app.post("/inventory/check-simulation")
async def check_inventory_simulation(file: UploadFile = File(...)):
    # Simulate processing delay
    time.sleep(1.0)
    
    # Random probability: 90% Success
    is_available = random.random() < 0.9
    
    return {
        "available": is_available,
        "message": "Stock Available" if is_available else "Out of Stock"
    }
