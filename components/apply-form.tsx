"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { sendApplication } from "@/app/actions";
import { isBookable, seatsLeft, seatsNeeded } from "@/lib/booking";
import { money, shortDate } from "@/lib/format";
import { SITE } from "@/lib/site";
import { useData, useLive, useToday } from "@/lib/store";
import type { Stage, Traveller } from "@/lib/types";
import { MAX_TRAVELLERS, ROOMS } from "@/lib/validate";
import { useSend } from "./use-send";

type Row = Traveller & { key: number };

export function ApplyForm({ initialTrip }: { initialTrip: string }) {
  const data = useData();
  const live = useLive();
  const day = useToday();
  const trips = data.trips.filter((t) => isBookable(t, day)).sort((a, b) => a.start.localeCompare(b.start));
  const [tripId, setTripId] = useState(initialTrip);
  const [others, setOthers] = useState<Row[]>([]);
  const nextKey = useRef(1);
  const { send, pending, error, setError } = useSend();
  const requestId = useRef(""); // stays the same when the form is sent again after a lost connection
  const [done, setDone] = useState<{ ref: string; stage: Stage } | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (done) heading.current?.focus(); }, [done]);

  const trip = trips.find((t) => t.id === tripId);
  const needed = 1 + seatsNeeded({ travellers: others });
  const left = trip ? seatsLeft(data, trip) : 0;
  const edit = (key: number, patch: Partial<Traveller>) => setOthers(others.map((o) => (o.key === key ? { ...o, ...patch } : o)));

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const get = (k: string) => String(form.get(k) ?? "").trim();
    if (!trip) return setError("Please choose a trip.");
    requestId.current ||= crypto.randomUUID();
    send(
      () => sendApplication(
        {
          tripId, name: get("name"), phone: get("phone"), email: get("email"), island: get("island"), room: get("room"), needs: get("needs"),
          travellers: [{ name: get("name"), age: "adult" }, ...others.map(({ name, age }) => ({ name, age }))],
        },
        requestId.current,
      ),
      setDone,
    );
  }

  if (!live)
    return (
      <div className="wrap band stack">
        <h2>Online applications open soon</h2>
        <p className="lead">To book a place now, call our office on <a href={SITE.phoneHref}>{SITE.phone}</a> or write to <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.</p>
        <div className="row"><Link className="btn" href="/schedules">See the schedules</Link></div>
      </div>
    );

  if (done) {
    const waiting = done.stage === "waitlist";
    return (
      <div className="wrap band stack" role="status">
        <h2 ref={heading} tabIndex={-1}>{waiting ? "You are on the waiting list" : "Your slots are held"}</h2>
        <p className="lead">{waiting ? "This trip does not have enough slots for your group right now. We will contact you if places open." : "Our team will call you to confirm your place and explain the next step."}</p>
        <p>Your reference</p>
        <p className="ref">{done.ref}</p>
        <p>Write it down. You need it, with your phone number, to track your application.</p>
        <div className="row"><Link className="btn" href={`/track?ref=${done.ref}`}>Track this application</Link><Link className="btn line" href="/guidelines">Read the guidelines</Link></div>
      </div>
    );
  }

  return (
    <div className="wrap band aside">
      <form onSubmit={submit}>
        <div className="field">
          <label htmlFor="trip">Trip</label>
          <select id="trip" value={trip ? tripId : ""} onChange={(e) => setTripId(e.target.value)} required>
            <option value="" disabled>Choose a trip</option>
            {trips.map((t) => <option key={t.id} value={t.id}>{t.name}, {shortDate(t.start)}</option>)}
          </select>
        </div>
        <fieldset>
          <legend>Your details</legend>
          <div className="two" style={{ gap: 18 }}>
            <div className="field"><label htmlFor="name">Full name, as in your passport</label><input id="name" name="name" autoComplete="name" maxLength={100} required /></div>
            <div className="field"><label htmlFor="phone">Phone number</label><input id="phone" name="phone" type="tel" autoComplete="tel" maxLength={25} required /></div>
            <div className="field"><label htmlFor="email">Email <span className="hint">(optional)</span></label><input id="email" name="email" type="email" autoComplete="email" maxLength={120} /></div>
            <div className="field"><label htmlFor="island">Island and atoll</label><input id="island" name="island" maxLength={80} required /></div>
          </div>
        </fieldset>
        <fieldset>
          <legend>Travelling with you</legend>
          {others.map((o, i) => (
            <div className="person" key={o.key}>
              <div className="field"><label htmlFor={`n${o.key}`}>Full name of traveller {i + 2}</label><input id={`n${o.key}`} value={o.name} onChange={(e) => edit(o.key, { name: e.target.value })} maxLength={100} required /></div>
              <div className="field"><label htmlFor={`a${o.key}`}>Age group</label>
                <select id={`a${o.key}`} value={o.age} onChange={(e) => edit(o.key, { age: e.target.value as Traveller["age"] })}>
                  <option value="adult">Adult</option><option value="child">Child, 2 to 11</option><option value="infant">Infant, under 2</option>
                </select></div>
              <button type="button" className="btn line" onClick={() => setOthers(others.filter((x) => x.key !== o.key))} aria-label={`Remove traveller ${i + 2}`}>Remove</button>
            </div>
          ))}
          {others.length < MAX_TRAVELLERS - 1
            ? <button type="button" className="btn line" onClick={() => setOthers([...others, { key: nextKey.current++, name: "", age: "adult" }])}>Add a traveller</button>
            : <p className="small">For more than ten people, please contact our office.</p>}
        </fieldset>
        <div className="field"><label htmlFor="room">Room preference</label>
          <select id="room" name="room" defaultValue={ROOMS[0]}>{ROOMS.map((r) => <option key={r}>{r}</option>)}</select></div>
        <div className="field"><label htmlFor="needs">Anything we should prepare for? <span className="hint">(optional)</span></label>
          <textarea id="needs" name="needs" rows={3} maxLength={600} placeholder="For example, a wheelchair or a ground-floor room" /></div>
        <label className="check"><input type="checkbox" required /> <span>I agree that Al Fajr may keep these details and contact me about this application.</span></label>
        <p className="small">Do not enter passport numbers here. Our office collects documents directly.</p>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn" type="submit" style={{ justifySelf: "start" }} disabled={pending}>{pending ? "Sending" : "Send application"}</button>
      </form>
      <div className="panel sticky stack" aria-live="polite">
        <h3>{trip ? trip.name : "Your trip"}</h3>
        {trip ? (
          <>
            <dl className="facts" style={{ marginBottom: 0 }}>
              <div><dt>Leaves</dt><dd>{shortDate(trip.start)}</dd></div>
              <div><dt>Slots needed</dt><dd>{needed}</dd></div>
              <div><dt>Slots left</dt><dd>{left}</dd></div>
              <div><dt>Estimated total</dt><dd>{money(trip.price * needed)}</dd></div>
            </dl>
            <p className="small">{needed > left ? "There are not enough slots, so your group will join the waiting list." : "The estimate uses the full price for adults and children. Our office confirms the final amount."}</p>
          </>
        ) : <p className="small">Choose a trip to see its price and the slots left.</p>}
      </div>
    </div>
  );
}
