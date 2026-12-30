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
    alerts = []
    while not pq.empty():
        days_left, _, item = pq.get()
        alerts.append((days_left, item))
    return alerts

# if __name__ == "__main__":
#     from datetime import timedelta

#     v1 = Vehicle(1, "B-123-ABC", "Ford Transit", 2021, 85000, 250.0, 80.0, 1)
#     v2 = Vehicle(2, "IF-99-XYZ", "Dacia Dokker", 2020, 112000, 180.0, 50.0, 1)

#     index = index_vehicles_by_plate([v1, v2])
#     print("Căutare rapidă:", find_vehicle_by_plate(index, "B-123-ABC"))

#     update_mileage(index, "B-123-ABC", 86500)
#     print("Kilometraj actualizat:", index["B-123-ABC"].mileage_km)

#     today = date.today()
#     acte = [
#         ComplianceItem(1, 1, "RCA", today + timedelta(days=20)),
#         ComplianceItem(2, 1, "ITP", today + timedelta(days=5)),
#         ComplianceItem(3, 2, "ROVINIETA", today - timedelta(days=2)), # deja expirat
#         ComplianceItem(4, 2, "REVIZIE", today + timedelta(days=90)),  # nu trebuie să apară
#     ]

#     print("\nAlerte urgente:")
#     for days_left, item in get_expiring_alerts(acte, days_threshold=30):
#         print(f"  {item.doc_type} (vehicul #{item.vehicle_id}): {days_left} zile")