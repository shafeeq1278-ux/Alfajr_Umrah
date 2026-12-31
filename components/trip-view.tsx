"use client";
import Link from "next/link";
import { isBookable, seatsLeft } from "@/lib/booking";
import { addDays, longDate, money, nights } from "@/lib/format";
import { useData, useReady, useToday } from "@/lib/store";
import type { Trip } from "@/lib/types";
import { Slots } from "./departures";
import { Details, NotIncluded } from "./packages";

export function Flights({ trip }: { trip: Trip }) {
  return trip.flights.map((f, i) => (
    <div className="flight" key={i}>
      <div><b>{f.departs}</b>{f.from}</div>
      <div className="mid small">{f.number}<br />{f.date && longDate(f.date)}</div>
      <div><b>{f.arrives}</b>{f.to}</div>
    </div>
  ));
}

export function Itinerary({ trip }: { trip: Trip }) {
  return (
    <ol className="days">
      {trip.days.map((d, i) => (
        <li key={i}>
          <div className="small">Day {i + 1}<br />{longDate(addDays(trip.start, i)).replace(/ \d{4}$/, "")}</div>
          <div><h3>{d.title}</h3><p>{d.detail}</p></div>
        </li>
      ))}
    </ol>
  );
}

export function TripView({ id }: { id: string }) {
  const data = useData();
  const ready = useReady();
  const day = useToday();
  const trip = data.trips.find((t) => t.id === id);
  if (!trip)
    return (
      <div className="wrap band stack">
        <h1>{ready ? "Trip not found" : "Loading trip"}</h1>
        {ready && <p><Link href="/schedules">See all schedules</Link></p>}
      </div>
    );
  const pack = data.packages.find((p) => p.id === trip.packageId);
  const bookable = isBookable(trip, day);
  return (
    <>
      <div className="dark stars"><div className="wrap pagehead">
        <h1>{trip.name}</h1>
        <p className="lead">{trip.summary}</p>
      </div></div>
      <div className="wrap band aside">
        <div>
          <section className="section"><h2>Flights</h2>{trip.flights.length ? <Flights trip={trip} /> : <p className="lead">Flights will appear here once they are booked.</p>}</section>
          <section className="section"><h2>Day by day</h2>{trip.days.length ? <Itinerary trip={trip} /> : <p className="lead">The itinerary will appear here soon.</p>}</section>
          {pack && (
            <section className="section">
              <h2>What is included</h2>
              <Details pack={pack} />
              {pack.excluded.length > 0 && <><h3 style={{ marginTop: 32 }}>Not included</h3><NotIncluded pack={pack} /></>}
            </section>
          )}
        </div>
        <div className="panel sticky stack">
          <Slots data={data} trip={trip} />
          {pack && <p><Link href={`/packages#${pack.id}`}>{pack.name} package</Link></p>}
          <dl className="facts" style={{ marginBottom: 0 }}>
            <div><dt>Leaves</dt><dd>{longDate(trip.start)}</dd></div>
            <div><dt>Returns</dt><dd>{longDate(trip.end)}</dd></div>
            <div><dt>Length</dt><dd>{nights(trip.start, trip.end)} nights</dd></div>
            <div><dt>Price per person</dt><dd>{money(trip.price)}</dd></div>
          </dl>
          <p className="small">{trip.makkahHotel}<br />{trip.madinahHotel}</p>
          {bookable && <Link className="btn" style={{ width: "100%" }} href={`/apply?trip=${encodeURIComponent(trip.id)}`}>{seatsLeft(data, trip) ? "Apply for this trip" : "Join the waiting list"}</Link>}
        </div>
      </div>
    </>
  );
}
