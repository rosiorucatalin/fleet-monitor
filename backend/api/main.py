import sys
from pathlib import Path
from dataclasses import asdict

from pydantic import BaseModel
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

sys.path.append(str(Path(__file__).resolve().parent.parent / "core"))

from models import Vehicle
from storage import load_data, save_data
from service import (
    index_vehicles_by_plate,
    find_vehicle_by_plate,
    update_mileage,
    get_expiring_alerts,
)

app = FastAPI(title="Fleet Monitor API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class MileageUpdate(BaseModel):
    new_km: int


class VehicleCreate(BaseModel):
    plate_number: str
    make_model: str
    year: int
    mileage_km: int
    daily_rate: float
    tank_capacity_liters: float
    company_id: int = 1
    is_available: bool = True


@app.get("/vehicles")
def get_vehicles():
    vehicles, _ = load_data()
    return [asdict(v) for v in vehicles]


@app.get("/vehicles/{plate_number}")
def get_vehicle(plate_number: str):
    vehicles, _ = load_data()
    vehicles_by_plate = index_vehicles_by_plate(vehicles)
    vehicle = find_vehicle_by_plate(vehicles_by_plate, plate_number)
    if vehicle is None:
        raise HTTPException(status_code=404, detail="Vehiculul nu a fost gasit.")
    return asdict(vehicle)


@app.get("/alerts")
def get_alerts(days_threshold: int = 30):
    _, compliance_items = load_data()
    alerts = get_expiring_alerts(compliance_items, days_threshold)
    result = []
    for days_left, item in alerts:
        item_dict = asdict(item)
        item_dict["expiry_date"] = item_dict["expiry_date"].isoformat()
        result.append({"days_left": days_left, "item": item_dict})
    return result


@app.patch("/vehicles/{plate_number}/mileage")
def patch_vehicle_mileage(plate_number: str, mileage_update: MileageUpdate):
    vehicles, compliance_items = load_data()
    vehicles_by_plate = index_vehicles_by_plate(vehicles)
    try:
        vehicle = update_mileage(vehicles_by_plate, plate_number, mileage_update.new_km)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    if vehicle is None:
        raise HTTPException(status_code=404, detail="Vehiculul nu a fost gasit.")
    save_data(list(vehicles_by_plate.values()), compliance_items)
    return asdict(vehicle)


@app.post("/vehicles", status_code=201)
def create_vehicle(payload: VehicleCreate):
    vehicles, compliance_items = load_data()
    vehicles_by_plate = index_vehicles_by_plate(vehicles)

    plate = payload.plate_number.strip().upper()
    if find_vehicle_by_plate(vehicles_by_plate, plate):
        raise HTTPException(
            status_code=400,
            detail="Exista deja un vehicul cu acest numar de inmatriculare.",
        )

    next_id = max((v.id for v in vehicles), default=0) + 1
    new_vehicle = Vehicle(
        id=next_id,
        plate_number=plate,
        make_model=payload.make_model.strip(),
        year=payload.year,
        mileage_km=payload.mileage_km,
        daily_rate=payload.daily_rate,
        tank_capacity_liters=payload.tank_capacity_liters,
        company_id=payload.company_id,
        is_available=payload.is_available,
    )
    vehicles.append(new_vehicle)
    save_data(vehicles, compliance_items)
    return asdict(new_vehicle)