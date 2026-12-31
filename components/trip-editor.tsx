"use client";
import { useState, type FormEvent } from "react";
import { seatsNeeded } from "@/lib/booking";
import { getData, saveData, useData } from "@/lib/store";
import type { Day, Flight, Trip } from "@/lib/types";

const BLANK: Trip = {
  id: "", packageId: "", name: "", state: "open", start: "", end: "", price: 0, seats: 40, taken: 0,
  makkahHotel: "", madinahHotel: "", summary: "", flights: [], days: [],
};
const FLIGHT: [keyof Flight, string][] = [["date", "Date"], ["number", "Flight number"], ["from", "From"], ["departs", "Departs"], ["to", "To"], ["arrives", "Arrives"]];

export function TripEditor({ trip, onClose }: { trip?: Trip; onClose: () => void }) {
  const { packages } = useData();
  const [t, setT] = useState<Trip>(trip ?? BLANK);
  const [error, setError] = useState("");
  const set = (patch: Partial<Trip>) => setT({ ...t, ...patch });
  const setFlight = (i: number, patch: Partial<Flight>) => set({ flights: t.flights.map((f, x) => (x === i ? { ...f, ...patch } : f)) });
  const setDay = (i: number, patch: Partial<Day>) => set({ days: t.days.map((d, x) => (x === i ? { ...d, ...patch } : d)) });

  function save(e: FormEvent) {
    e.preventDefault();
    if (t.end <= t.start) return setError("The return date must be after the departure date.");
    const d = getData();
    const held = d.applications
      .filter((a) => a.tripId === t.id && a.stage !== "waitlist" && a.stage !== "cancelled")
      .reduce((n, a) => n + seatsNeeded(a), 0);
    if (t.seats < t.taken + held)
      return setError(`${t.taken + held} slots are already taken (${held} from website applications), so the total cannot be lower than that.`);
    const next: Trip = { ...t, id: t.id || `trip-${crypto.randomUUID().slice(0, 8)}` };
    saveData({ ...d, trips: t.id ? d.trips.map((x) => (x.id === t.id ? next : x)) : [...d.trips, next] });
    onClose();
  }

  const text = (key: "name" | "makkahHotel" | "madinahHotel" | "summary", label: string) => (
    <div className="field"><label htmlFor={key}>{label}</label><input id={key} value={t[key]} onChange={(e) => set({ [key]: e.target.value })} maxLength={200} required={key === "name"} /></div>
  );
  const number = (key: "price" | "seats" | "taken", label: string) => (
    <div className="field"><label htmlFor={key}>{label}</label><input id={key} type="number" min={0} step={1} value={Number.isNaN(t[key]) ? "" : t[key]} onChange={(e) => set({ [key]: e.target.valueAsNumber })} required /></div>
  );

  return (
    <form className="edit" onSubmit={save}>
      <h2>{trip ? `Edit ${trip.name}` : "Add a trip"}</h2>
      <div className="g3">
        {text("name", "Trip name")}
        <div className="field"><label htmlFor="start">Leaves</label><input id="start" type="date" value={t.start} onChange={(e) => set({ start: e.target.value })} required /></div>
        <div className="field"><label htmlFor="end">Returns</label><input id="end" type="date" value={t.end} onChange={(e) => set({ end: e.target.value })} required /></div>
        {number("price", "Price per person (MVR)")}
        {number("seats", "Total slots")}
        {number("taken", "Slots sold outside the website")}
        <div className="field"><label htmlFor="pack">Package</label>
          <select id="pack" value={t.packageId} onChange={(e) => set({ packageId: e.target.value })} required>
            <option value="" disabled>Choose a package</option>{packages.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select></div>
        <div className="field"><label htmlFor="state">Status</label>
          <select id="state" value={t.state} onChange={(e) => set({ state: e.target.value as Trip["state"] })}>
            <option value="open">Taking applications</option><option value="closed">Closed to applications</option><option value="completed">Completed, show in past trips</option>
          </select></div>
        {text("makkahHotel", "Makkah hotel")}
        {text("madinahHotel", "Madinah hotel")}
      </div>
      {text("summary", "Short description")}
      <fieldset>
        <legend>Flights</legend>
        {t.flights.map((f, i) => (
          <div className="line5" key={i}>
            {FLIGHT.map(([k, label]) => <div className="field" key={k}><label htmlFor={`f${i}${k}`}>{label}</label><input id={`f${i}${k}`} type={k === "date" ? "date" : "text"} value={f[k]} onChange={(e) => setFlight(i, { [k]: e.target.value })} maxLength={60} required /></div>)}
            <button type="button" className="btn line" aria-label={`Remove flight ${i + 1}`} onClick={() => set({ flights: t.flights.filter((_, x) => x !== i) })}>Remove</button>
          </div>
        ))}
        <button type="button" className="btn sm line" onClick={() => set({ flights: [...t.flights, { date: "", number: "", from: "", departs: "", to: "", arrives: "" }] })}>Add a flight</button>
      </fieldset>
      <fieldset>
        <legend>Itinerary</legend>
        {t.days.map((d, i) => (
          <div className="line2" key={i}>
            <div className="field"><label htmlFor={`d${i}`}>Day {i + 1}</label><input id={`d${i}`} value={d.title} onChange={(e) => setDay(i, { title: e.target.value })} maxLength={100} required /></div>
            <div className="field"><label htmlFor={`e${i}`}>What happens</label><input id={`e${i}`} value={d.detail} onChange={(e) => setDay(i, { detail: e.target.value })} maxLength={400} /></div>
            <button type="button" className="btn line" aria-label={`Remove day ${i + 1}`} onClick={() => set({ days: t.days.filter((_, x) => x !== i) })}>Remove</button>
          </div>
        ))}
        <button type="button" className="btn sm line" onClick={() => set({ days: [...t.days, { title: "", detail: "" }] })}>Add a day</button>
      </fieldset>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="row"><button className="btn">Save trip</button><button type="button" className="btn line" onClick={onClose}>Cancel</button></div>
    </form>
  );
}
