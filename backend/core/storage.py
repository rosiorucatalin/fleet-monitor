import json
from dataclasses import asdict
from datetime import date
from pathlib import Path
from models import Vehicle, ComplianceItem

BASE_DIR = Path(__file__).resolve().parent
DATA_FILE = BASE_DIR / "data" / "fleet.json"

def save_data(vehicles, compliance_items, filepath=DATA_FILE):
    vehicles_data = [asdict(vehicle) for vehicle in vehicles]
    item_data = []
    for item in compliance_items:
        item_dict = asdict(item)
        item_dict["expiry_date"] = item_dict["expiry_date"].isoformat()
        item_data.append(item_dict)
    data = {
        "vehicles": vehicles_data,
        "compliance_items": item_data
    }
    Path(filepath).parent.mkdir(parents=True, exist_ok=True)
    with open(filepath, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)

def load_data(filepath=DATA_FILE):
    try:
        with open(filepath, "r", encoding="utf-8") as f:
            data = json.load(f)
    except FileNotFoundError:
        return [], []
    vehicles = [Vehicle(**item) for item in data["vehicles"]]
    compliance_items = []
    for item in data["compliance_items"]:
        item["expiry_date"] = date.fromisoformat(item["expiry_date"])
        compliance_items.append(ComplianceItem(**item))
    return vehicles, compliance_items



if __name__ == "__main__":
    # 1. Creăm o mașină de probă
    masina_test = Vehicle(
        id=1,
        plate_number="B-123-ABC",
        make_model="Ford Transit",
        year=2021,
        mileage_km=85000,
        daily_rate=250.0,
        tank_capacity_liters=80.0,
        company_id=1
    )

    # 2. Creăm un document de probă (ITP) pentru mașina cu id=1
    itp_test = ComplianceItem(
        id=1,
        vehicle_id=1,
        doc_type="ITP",
        expiry_date=date(2027, 5, 14),
        company_id=1,
        notes="Verificare la service"
    )

    # 3. Salvăm în fișierul JSON
    save_data([masina_test], [itp_test])
    print("Am salvat datele în data/fleet.json!")

    # 4. Citim datele înapoi din fișier și le afișăm
    vehicule_incarcate, acte_incarcate = load_data()
    print("\nVehicule încărcate:", vehicule_incarcate)
    print("Acte încărcate:", acte_incarcate)