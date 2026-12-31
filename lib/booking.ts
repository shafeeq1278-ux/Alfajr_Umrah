import { today } from "./format.ts";
import type { Application, Data, Stage, Trip } from "./types.ts";

export const JOURNEY: { stage: Stage; label: string; meaning: string }[] = [
  { stage: "received", label: "Application received", meaning: "Your slot is held while our team reviews your application." },
  { stage: "confirmed", label: "Slot confirmed", meaning: "Our team has spoken with you and your place on the trip is confirmed." },
  { stage: "documents", label: "Documents checked", meaning: "Passports, photos and vaccination certificates are in order." },
  { stage: "visa", label: "Visa issued", meaning: "Umrah visas are issued for everyone on your application." },
  { stage: "ready", label: "Ready to travel", meaning: "Flights, hotels and transport are set. Your group leader will be in touch." },
  { stage: "completed", label: "Umrah completed", meaning: "May Allah accept your Umrah." },
];

export const STAGE_LABEL: Record<Stage, string> = {
  ...(Object.fromEntries(JOURNEY.map((s) => [s.stage, s.label])) as Record<Stage, string>),
  waitlist: "On the waiting list",
  cancelled: "Cancelled",
};

export const holdsSeat = (stage: Stage) => stage !== "waitlist" && stage !== "cancelled";

/** Infants travel on a parent's lap, so they do not use a slot. */
export const seatsNeeded = (a: Pick<Application, "travellers">) =>
  a.travellers.filter((t) => t.age !== "infant").length;

export function seatsLeft(data: Data, trip: Trip): number {
  const held = data.applications
    .filter((a) => a.tripId === trip.id && holdsSeat(a.stage))
    .reduce((sum, a) => sum + seatsNeeded(a), 0);
  return Math.max(0, trip.seats - trip.taken - held);
}

export const isBookable = (trip: Trip, today: string) => trip.state === "open" && trip.start > today;

export type NewApplication = Omit<Application, "ref" | "stage" | "note" | "createdAt">;
type Result = { ok: true; data: Data; application: Application } | { ok: false; error: string };

export function apply(data: Data, input: NewApplication, ref: string, now: string): Result {
  const trip = data.trips.find((t) => t.id === input.tripId);
  if (!trip || !isBookable(trip, today(new Date(now))))
    return { ok: false, error: "This trip is no longer taking applications. Please choose another trip." };
  const needed = seatsNeeded(input);
  if (needed < 1) return { ok: false, error: "Please include at least one adult or child on the application." };
  const application: Application = {
    ...input,
    ref,
    stage: needed <= seatsLeft(data, trip) ? "received" : "waitlist",
    note: "",
    createdAt: now,
  };
  return { ok: true, application, data: { ...data, applications: [application, ...data.applications] } };
}

export function setStage(data: Data, ref: string, stage: Stage): Result {
  const current = data.applications.find((a) => a.ref === ref);
  const trip = data.trips.find((t) => t.id === current?.tripId);
  if (!current || !trip) return { ok: false, error: "That application could not be found." };
  if (!holdsSeat(current.stage) && holdsSeat(stage) && seatsNeeded(current) > seatsLeft(data, trip))
    return {
      ok: false,
      error: `${trip.name} has ${seatsLeft(data, trip)} slots left and this application needs ${seatsNeeded(current)}. Free up slots or raise the trip's total first.`,
    };
  const application = { ...current, stage };
  return {
    ok: true,
    application,
    data: { ...data, applications: data.applications.map((a) => (a.ref === ref ? application : a)) },
  };
}

const digits = (s: string) => s.replace(/\D/g, "").replace(/^(00)?960(?=\d{7}$)/, "");

export const findApplication = (data: Data, ref: string, phone: string) =>
  data.applications.find(
    (a) => a.ref === ref.trim().toUpperCase() && digits(phone) !== "" && digits(a.phone) === digits(phone),
  );

/** Letters and digits that are hard to mix up when read over the phone. */
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export function newRef(): string {
  let out = "";
  while (out.length < 6) {
    const [byte] = crypto.getRandomValues(new Uint8Array(1));
    if (byte < 248) out += ALPHABET[byte % 31];
  }
  return `AF-${out}`;
}
