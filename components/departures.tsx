"use client";
import Link from "next/link";
import { isBookable, seatsLeft } from "@/lib/booking";
import { dayNum, money, monthYear, nights, shortDate } from "@/lib/format";
import { useData, useToday } from "@/lib/store";
import type { Data, Trip } from "@/lib/types";

export function Slots({ data, trip }: { data: Data; trip: Trip }) {
  const day = useToday();
  if (trip.state === "completed") return <span className="tag">Completed</span>;
  if (!isBookable(trip, day)) return <span className="tag stop">Applications closed</span>;
  const left = seatsLeft(data, trip);
  if (left === 0) return <span className="tag stop">Full, waiting list open</span>;
  return <span className={left <= 10 ? "tag few" : "tag go"}>{left} {left === 1 ? "slot" : "slots"} left</span>;
}

export function Departures({ limit }: { limit?: number }) {
  const data = useData();
  const day = useToday();
  const trips = data.trips
    .filter((t) => t.state !== "completed" && t.start > day)
    .sort((a, b) => a.start.localeCompare(b.start))
    .slice(0, limit);
  if (!trips.length)
    return <p className="lead">New dates are being prepared. <Link href="/contact">Contact us</Link> and we will tell you when they open.</p>;
  return (
    <ul className="departures">
      {trips.map((t) => (
        <li key={t.id}>
          <div className="date"><b>{dayNum(t.start)}</b>{monthYear(t.start)}</div>
          <div>
            <h3><Link href={`/schedules/${t.id}`}>{t.name}</Link></h3>
            <p className="small" style={{ marginBlock: "4px 8px" }}>{nights(t.start, t.end)} nights, returning {shortDate(t.end)}</p>
            <Slots data={data} trip={t} />
          </div>
          <div className="price"><b>{money(t.price)}</b><span className="small">per person</span></div>
          <Link className="btn sm line" href={`/schedules/${t.id}`} aria-label={`View ${t.name}`}>View trip</Link>
        </li>
      ))}
    </ul>
  );
}

export function PastTrips() {
  const data = useData();
  const trips = data.trips.filter((t) => t.state === "completed").sort((a, b) => b.start.localeCompare(a.start)).slice(0, 6);
  if (!trips.length) return <p className="lead">Our past trips will appear here soon.</p>;
  return (
    <ul className="three past">
      {trips.map((t) => (
        <li key={t.id}>
          <span className="small">{monthYear(t.start)}{t.sample ? " (sample)" : ""}</span>
          <h3>{t.name}</h3>
          <p className="small">{t.summary}</p>
        </li>
      ))}
    </ul>
  );
}

export function Testimonies() {
  const { testimonies } = useData();
  const real = testimonies.filter((t) => !t.sample);
  const shown = (real.length ? real : testimonies).slice(0, 6);
  if (!shown.length) return <p className="lead">Words from our pilgrims will appear here soon.</p>;
  return (
    <div className="three">
      {shown.map((t) => (
        <figure key={t.id} className="words" style={{ margin: 0 }}>
          <blockquote>{t.words}</blockquote>
          <figcaption className="small">{t.name}, {t.trip}{t.sample ? " (sample)" : ""}</figcaption>
        </figure>
      ))}
    </div>
  );
}
