from queue import PriorityQueue
from datetime import date
from models import Vehicle, ComplianceItem

def index_vehicles_by_plate(vehicles):
    return {v.plate_number: v for v in vehicles}

def find_vehicle_by_plate(vehicles_by_plate, plate_number):
    return vehicles_by_plate.get(plate_number)

def update_mileage(vehicles_by_plate, plate_number, new_km):
    vehicle = find_vehicle_by_plate(vehicles_by_plate, plate_number)
    if vehicle is None:
        return None
    if new_km < vehicle.mileage_km:
        raise ValueError("Kilometrajul nou nu poate fi mai mic decât cel curent!")
    vehicle.mileage_km = new_km
    return vehicle

def get_expiring_alerts(compliance_items, days_threshold=30):
    today = date.today()
    pq = PriorityQueue()
    for item in compliance_items:
        days_left = (item.expiry_date - today).days
        if days_left <= days_threshold:
            pq.put((days_left, item.id, item))