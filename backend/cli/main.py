import sys
from pathlib import Path

sys.path.append(str(Path(__file__).resolve().parent.parent / "core"))

from datetime import date
from models import Vehicle, ComplianceItem
from storage import save_data, load_data
from service import index_vehicles_by_plate, find_vehicle_by_plate, update_mileage, get_expiring_alerts

def main():
    vehicles, compliance_items = load_data()
    vehicles_by_plate = index_vehicles_by_plate(vehicles)
    while True:
        print("\n=== Meniu Principal ===")
        print("1. Cautare vehicul dupa numar de inmatriculare")
        print("2. Actualizare kilometraj")
        print("3. Afisare alerte documente expiring")
        print("4. Iesire")
        choice = input("Alege o optiune: ")
        if choice == "1":
            plate_number = input("Introdu numarul de inmatriculare: ")
            vehicle = find_vehicle_by_plate(vehicles_by_plate, plate_number)
            if vehicle:
                print(f"Vehicul gasit: {vehicle.make_model}, An: {vehicle.year}, Kilometraj: {vehicle.mileage_km} km")
            else:
                print("Vehiculul nu a fost gasit.")
        elif choice == "2":
            plate_number = input("Introdu numarul de inmatriculare: ")
            try:
                new_km = int(input("Introdu noul kilometraj (km): "))
                vehicle = update_mileage(vehicles_by_plate, plate_number, new_km)
                if vehicle:
                    print(f"Kilometraj actualizat: {vehicle.mileage_km} km")
                    save_data(list(vehicles_by_plate.values()), compliance_items)
                else:
                    print("Vehiculul nu a fost gasit.")
            except ValueError as e:
                print(e)
        elif choice == "3":
            days_threshold = int(input("Introdu numarul de zile pentru alerta (default 30): ") or 30)
            
            alerts = get_expiring_alerts(compliance_items, days_threshold)
            if alerts:
                print(f"Alerte pentru documente expira in {days_threshold} zile:")
                for days_left, item in alerts:
                    print(f"  {item.doc_type} (vehicul #{item.vehicle_id}): {days_left} zile")
            else:
                print("Nu exista alerte pentru documente expiring.")
        elif choice == "4":
            print("Iesire din aplicatie.")
            break
if __name__ == "__main__":
    main()