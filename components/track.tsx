"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { track } from "@/app/actions";
import { JOURNEY, STAGE_LABEL } from "@/lib/booking";
import { longDate, shortDate } from "@/lib/format";
import type { Tracked } from "@/lib/repo";
import { Flights, Itinerary } from "./trip-view";
import { useSend } from "./use-send";

export function Track({ initialRef }: { initialRef: string }) {
  const [found, setFound] = useState<Tracked | null | undefined>(); // undefined until a search has finished
  const { send, pending, error } = useSend();
  const trip = found?.trip;
  const at = found ? JOURNEY.findIndex((s) => s.stage === found.stage) : -1;

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setFound(undefined);
    send(() => track(form.get("ref"), form.get("phone")), (result) => setFound(result.found));
  }

  return (
    <div className="wrap band aside">
      <div aria-live="polite">
        {error && <p className="error">{error}</p>}
        {found === undefined && !error && <p className="lead">Your progress, flights and itinerary will appear here.</p>}
        {found === null && <p className="error">No application matches that reference and phone number. Check both and try again, or <Link href="/contact">contact us</Link>.</p>}
        {found && trip && (
          <>
            <section className="section stack">
              <h2>{STAGE_LABEL[found.stage]}</h2>
              <p className="lead">{found.name}, {found.travellers} {found.travellers === 1 ? "traveller" : "travellers"} on the <Link href={`/schedules/${trip.id}`}>{trip.name}</Link>, leaving {longDate(trip.start)}. Applied on {shortDate(found.createdAt.slice(0, 10))}.</p>
              {found.note && <p className="ok"><strong>Message from our team:</strong> {found.note}</p>}
              {found.stage === "waitlist" && <p>We will contact you if places open on this trip. You can also <Link href="/schedules">look at other dates</Link>.</p>}
              {found.stage === "cancelled" && <p>This application is no longer active. Please <Link href="/contact">contact us</Link> if you did not expect this.</p>}
            </section>
            {at >= 0 && (
              <section className="section">
                <h2>Progress</h2>
                <ol className="journey">
                  {JOURNEY.map((s, i) => (
                    <li key={s.stage} className={i < at || (i === at && s.stage === "completed") ? "done" : i === at ? "now" : ""} aria-current={i === at ? "step" : undefined}>
                      <h3>{s.label}</h3>{i === at && <p>{s.meaning}</p>}
                    </li>
                  ))}
                </ol>
              </section>
            )}
            {at >= 1 && (
              <>
                <section className="section"><h2>Your flights</h2>{trip.flights.length ? <Flights trip={trip} /> : <p>Flights will appear here once they are booked.</p>}</section>
                <section className="section"><h2>Your itinerary</h2>{trip.days.length ? <Itinerary trip={trip} /> : <p>The itinerary will appear here soon.</p>}</section>
              </>
            )}
          </>
        )}
      </div>
      <form onSubmit={submit} className="panel first">
        <div className="field"><label htmlFor="ref">Reference</label><input id="ref" name="ref" defaultValue={initialRef} placeholder="AF-" autoComplete="off" autoCapitalize="characters" required /></div>
        <div className="field"><label htmlFor="phone">Phone number</label><input id="phone" name="phone" type="tel" autoComplete="tel" required /></div>
        <button className="btn" type="submit" disabled={pending}>{pending ? "Searching" : "Show my application"}</button>
      </form>
    </div>
  );
}
