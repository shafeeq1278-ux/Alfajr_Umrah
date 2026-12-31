import type { NewApplication } from "./booking.ts";
import type { DetailKind, Package, Testimony, Trip, Traveller } from "./types.ts";

// Anyone can call the server directly, so every value is checked again here.
// Each function returns clean data, or a sentence that says what to fix.

type Loose = Record<string, unknown>;
const obj = (v: unknown): Loose => (v && typeof v === "object" ? (v as Loose) : {});
const list = (v: unknown, max: number): Loose[] => (Array.isArray(v) ? v.slice(0, max).map(obj) : []);
export const text = (v: unknown, max: number) =>
  (typeof v === "string" ? v : "").replace(/\u0000/g, "").trim().slice(0, max);
const isDay = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().startsWith(s);
const isCount = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= 0 && (v as number) <= 10_000_000;
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
export const isUuid = (v: unknown): v is string => typeof v === "string" && UUID.test(v);

const AGES: Traveller["age"][] = ["adult", "child", "infant"];
export const ROOMS = ["Shared with the group", "Family room", "Double room"];
export const MAX_TRAVELLERS = 10;
export const DETAIL_KINDS: DetailKind[] = ["hotel", "flight", "visa", "transport", "meals", "ziyarah", "guide", "insurance"];

export function cleanApplication(value: unknown): NewApplication | string {
  const v = obj(value);
  const a: NewApplication = {
    tripId: text(v.tripId, 100), name: text(v.name, 100), phone: text(v.phone, 25), email: text(v.email, 120),
    island: text(v.island, 80), room: text(v.room, 40), needs: text(v.needs, 600),
    travellers: list(v.travellers, MAX_TRAVELLERS + 1).map((t) => ({ name: text(t.name, 100), age: t.age as Traveller["age"] })),
  };
  if (!a.tripId) return "Please choose a trip.";
  if (a.travellers.length > MAX_TRAVELLERS) return "For more than ten people, please contact our office.";
  if (!a.name || !a.travellers.length || a.travellers.some((t) => !t.name)) return "Please enter the full name of each traveller.";
  if (a.travellers.some((t) => !AGES.includes(t.age))) return "Please choose an age group for each traveller.";
  if (a.phone.replace(/\D/g, "").length < 7) return "Please enter a phone number with at least 7 digits.";
  if (a.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a.email)) return "Please check the email address, or leave it empty.";
  if (!a.island) return "Please enter your island and atoll.";
  if (!ROOMS.includes(a.room)) return "Please choose a room preference.";
  return a;
}

export function cleanTrip(value: unknown): Trip | string {
  const v = obj(value);
  const state = v.state as Trip["state"];
  const trip: Trip = {
    id: text(v.id, 100), packageId: text(v.packageId, 100), name: text(v.name, 200), state,
    start: text(v.start, 10), end: text(v.end, 10),
    price: v.price as number, seats: v.seats as number, taken: v.taken as number,
    makkahHotel: text(v.makkahHotel, 200), madinahHotel: text(v.madinahHotel, 200), summary: text(v.summary, 200),
    flights: list(v.flights, 20).map((f) => ({
      date: text(f.date, 10), from: text(f.from, 60), to: text(f.to, 60), number: text(f.number, 60), departs: text(f.departs, 60), arrives: text(f.arrives, 60),
    })),
    days: list(v.days, 60).map((d) => ({ title: text(d.title, 100), detail: text(d.detail, 400) })),
  };
  if (!trip.name) return "Please enter a trip name.";
  if (!["open", "closed", "completed"].includes(state)) return "Please choose a status.";
  if (!isDay(trip.start) || !isDay(trip.end)) return "Please enter the departure and return dates.";
  if (trip.end <= trip.start) return "The return date must be after the departure date.";
  if (![trip.price, trip.seats, trip.taken].every(isCount)) return "Please enter the price and slots as whole numbers.";
  if (trip.taken > trip.seats) return "The slots sold outside the website cannot be more than the total slots.";
  if (trip.flights.some((f) => !isDay(f.date))) return "Please enter a date for each flight.";
  return trip;
}

export function cleanPackage(value: unknown): Package | string {
  const v = obj(value);
  const details = obj(v.details);
  const pack: Package = {
    id: text(v.id, 100), name: text(v.name, 80), summary: text(v.summary, 200),
    details: Object.fromEntries(DETAIL_KINDS.map((k) => [k, text(details[k], 200)])) as Package["details"],
    excluded: [...new Set((Array.isArray(v.excluded) ? v.excluded : []).slice(0, 30).map((x) => text(x, 200)).filter(Boolean))],
  };
  return pack.name ? pack : "Please enter a package name.";
}

export function cleanTestimony(value: unknown): Omit<Testimony, "id"> | string {
  const v = obj(value);
  const t = { name: text(v.name, 80), trip: text(v.trip, 80), words: text(v.words, 500) };
  return t.name && t.trip && t.words ? t : "Please fill in the name, the trip and their words.";
}
