"use client";

import { useEffect, useState } from "react";

interface Vehicle {
  id: number;
  plate_number: string;
  make_model: string;
  year: number;
  mileage_km: number;
  daily_rate: number;
  tank_capacity_liters: number;
  is_available: boolean;
}

interface Alert {
  days_left: number;
  item: {
    id: number;
    vehicle_id: number;
    doc_type: string;
    expiry_date: string;
    notes: string | null;
  };
}

export default function Home() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mileageInputs, setMileageInputs] = useState<Record<string, string>>(
    {},
  );
  const [updateMessage, setUpdateMessage] = useState<
    Record<string, { text: string; isError: boolean }>
  >({});
  const [newPlate, setNewPlate] = useState("");
  const [newMakeModel, setNewMakeModel] = useState("");
  const [newYear, setNewYear] = useState("");
  const [newMileage, setNewMileage] = useState("");
  const [newDailyRate, setNewDailyRate] = useState("");
  const [newTankCapacity, setNewTankCapacity] = useState("");
  const [createMessage, setCreateMessage] = useState<{
    text: string;
    isError: boolean;
  } | null>(null);

  useEffect(() => {
    async function loadFleetData() {
      try {
        const [vehiclesRes, alertsRes] = await Promise.all([
          fetch("http://127.0.0.1:8000/vehicles"),
          fetch("http://127.0.0.1:8000/alerts?days_threshold=30"),
        ]);

        if (!vehiclesRes.ok || !alertsRes.ok) {
          throw new Error("Nu am putut citi datele de la API.");
        }

        const vehiclesData = await vehiclesRes.json();
        const alertsData = await alertsRes.json();

        setVehicles(vehiclesData);
        setAlerts(alertsData);
      } catch {
        setError("Asigură-te că serverul FastAPI rulează pe portul 8000.");
      } finally {
        setLoading(false);
      }
    }

    loadFleetData();
  }, []);

  async function handleUpdateMileage(plateNumber: string) {
    const rawValue = mileageInputs[plateNumber];
    const newKm = Number(rawValue);

    if (!rawValue || Number.isNaN(newKm) || !Number.isInteger(newKm)) {
      setUpdateMessage((prev) => ({
        ...prev,
        [plateNumber]: {
          text: "Introdu un număr întreg valid.",
          isError: true,
        },
      }));
      return;
    }

    try {
      const res = await fetch(
        `http://127.0.0.1:8000/vehicles/${encodeURIComponent(plateNumber)}/mileage`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ new_km: newKm }),
        },
      );

      const data = await res.json();

      if (!res.ok) {
        setUpdateMessage((prev) => ({
          ...prev,
          [plateNumber]: {
            text: data.detail || "Eroare la actualizare.",
            isError: true,
          },
        }));
        return;
      }

      setVehicles((prev) =>
        prev.map((v) => (v.plate_number === plateNumber ? data : v)),
      );
      setMileageInputs((prev) => ({ ...prev, [plateNumber]: "" }));
      setUpdateMessage((prev) => ({
        ...prev,
        [plateNumber]: { text: "Kilometraj actualizat!", isError: false },
      }));
    } catch {
      setUpdateMessage((prev) => ({
        ...prev,
        [plateNumber]: {
          text: "Eroare de conexiune cu API-ul.",
          isError: true,
        },
      }));
    }
  }

  async function handleCreateVehicle(e: React.FormEvent) {
    e.preventDefault();
    setCreateMessage(null);

    try {
      const res = await fetch("http://127.0.0.1:8000/vehicles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plate_number: newPlate,
          make_model: newMakeModel,
          year: Number(newYear),
          mileage_km: Number(newMileage),
          daily_rate: Number(newDailyRate),
          tank_capacity_liters: Number(newTankCapacity),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setCreateMessage({
          text: data.detail || "Eroare la adăugarea vehiculului.",
          isError: true,
        });
        return;
      }

      setVehicles((prev) => [...prev, data]);
      setNewPlate("");
      setNewMakeModel("");
      setNewYear("");
      setNewMileage("");
      setNewDailyRate("");
      setNewTankCapacity("");
      setCreateMessage({
        text: `Vehiculul ${data.plate_number} a fost adăugat!`,
        isError: false,
      });
    } catch {
      setCreateMessage({
        text: "Eroare de conexiune cu API-ul.",
        isError: true,
      });
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 p-8 text-slate-900">
      <div className="mx-auto max-w-4xl space-y-8">
        <header>
          <h1 className="text-3xl font-bold tracking-tight">Fleet Monitor</h1>
          <p className="text-slate-600">Panou de control conectat la FastAPI</p>
        </header>

        {loading && <p className="text-slate-500">Se încarcă datele...</p>}
        {error && (
          <p className="rounded-lg bg-red-100 p-4 text-red-700">{error}</p>
        )}

        {!loading && !error && (
          <>
            {/* Secțiunea Adaugă Vehicul */}
            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="mb-4 text-xl font-semibold">Adaugă vehicul nou</h2>
              <form
                onSubmit={handleCreateVehicle}
                className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
              >
                <input
                  type="text"
                  required
                  placeholder="Nr. înmatriculare (ex: CJ-10-ABC)"
                  value={newPlate}
                  onChange={(e) => setNewPlate(e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-500 focus:outline-none"
                />
                <input
                  type="text"
                  required
                  placeholder="Marcă și model (ex: Dacia Logan)"
                  value={newMakeModel}
                  onChange={(e) => setNewMakeModel(e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-500 focus:outline-none"
                />
                <input
                  type="number"
                  required
                  placeholder="An fabricație (ex: 2022)"
                  value={newYear}
                  onChange={(e) => setNewYear(e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-500 focus:outline-none"
                />
                <input
                  type="number"
                  required
                  placeholder="Kilometraj curent"
                  value={newMileage}
                  onChange={(e) => setNewMileage(e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-500 focus:outline-none"
                />
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="Tarif zilnic (RON)"
                  value={newDailyRate}
                  onChange={(e) => setNewDailyRate(e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-500 focus:outline-none"
                />
                <input
                  type="number"
                  step="0.1"
                  required
                  placeholder="Capacitate rezervor (L)"
                  value={newTankCapacity}
                  onChange={(e) => setNewTankCapacity(e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 sm:col-span-2 lg:col-span-3"
                >
                  Adaugă vehicul
                </button>
              </form>
              {createMessage && (
                <p
                  className={`mt-3 text-sm font-medium ${
                    createMessage.isError ? "text-red-600" : "text-emerald-600"
                  }`}
                >
                  {createMessage.text}
                </p>
              )}
            </section>
            {/* Secțiunea Vehicule */}
            <section className="space-y-4">
              <h2 className="text-xl font-semibold">
                Vehicule ({vehicles.length})
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {vehicles.map((v) => (
                  <div
                    key={v.id}
                    className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-bold">
                        {v.plate_number}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          v.is_available
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {v.is_available ? "Disponibil" : "Ocupat"}
                      </span>
                    </div>
                    <p className="mt-1 text-slate-700">
                      {v.make_model} ({v.year})
                    </p>
                    <p className="mt-3 text-sm text-slate-500">
                      Kilometraj:{" "}
                      <span className="font-semibold text-slate-900">
                        {v.mileage_km.toLocaleString("ro-RO")} km
                      </span>
                    </p>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleUpdateMileage(v.plate_number);
                      }}
                      className="mt-4 flex gap-2"
                    >
                      <input
                        type="number"
                        step="1"
                        placeholder="Km noi..."
                        value={mileageInputs[v.plate_number] ?? ""}
                        onChange={(e) =>
                          setMileageInputs((prev) => ({
                            ...prev,
                            [v.plate_number]: e.target.value,
                          }))
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-slate-500 focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="rounded-lg bg-slate-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-700"
                      >
                        Salvează
                      </button>
                    </form>
                    {updateMessage[v.plate_number] && (
                      <p
                        className={`mt-2 text-xs font-medium ${
                          updateMessage[v.plate_number].isError
                            ? "text-red-600"
                            : "text-emerald-600"
                        }`}
                      >
                        {updateMessage[v.plate_number].text}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* Secțiunea Alerte */}
            <section className="space-y-4">
              <h2 className="text-xl font-semibold">
                Alerte urgente ({alerts.length})
              </h2>
              {alerts.length === 0 ? (
                <p className="text-slate-500">
                  Nu există documente care expiră în următoarele 30 de zile.
                </p>
              ) : (
                <ul className="space-y-2">
                  {alerts.map((alert) => (
                    <li
                      key={alert.item.id}
                      className="flex items-center justify-between rounded-lg border border-amber-200 bg-amber-50 p-4"
                    >
                      <div>
                        <p className="font-semibold">{alert.item.doc_type}</p>
                        <p className="text-sm text-slate-600">
                          Vehicul #{alert.item.vehicle_id} · Expiră:{" "}
                          {alert.item.expiry_date}
                        </p>
                      </div>
                      <span
                        className={`text-sm font-bold ${
                          alert.days_left <= 0
                            ? "text-red-600"
                            : "text-amber-700"
                        }`}
                      >
                        {alert.days_left < 0
                          ? `Expirat acum ${Math.abs(alert.days_left)} zile`
                          : alert.days_left === 0
                            ? "Expiră azi"
                            : `În ${alert.days_left} zile`}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  );
}
