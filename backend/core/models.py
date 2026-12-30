from dataclasses import dataclass
from datetime import date
from typing import Optional
from queue import PriorityQueue

@dataclass
class Vehicle:
    id: int
    plate_number: str
    make_model: str
    year: int
    mileage_km: int
    daily_rate: float
    tank_capacity_liters: float
    company_id: int
    is_available: bool = True
@dataclass
class ComplianceItem:
    id: int
    vehicle_id: int
    doc_type: str
    expiry_date: date
    company_id: int = 1
    notes: Optional[str] = None
