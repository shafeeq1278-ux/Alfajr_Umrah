"use client";
import Link from "next/link";
import { useState } from "react";
import { addDays, dayNum, monthYear, nights, shortDate } from "@/lib/format";
import { useData, useToday } from "@/lib/store";
import type { Trip } from "@/lib/types";
import { Slots } from "./departures";
import { Icon } from "./icons";

const WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const hijriFormat = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { timeZone: "UTC", month: "long", year: "numeric" });
const hijri = (d: string) => {
  const parts = hijriFormat.formatToParts(new Date(`${d}T00:00:00Z`));
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return { month: get("month"), year: get("year") };
};

/** The Hijri months that a calendar month covers, such as "Shaʻban and Ramadan 1448". */
function hijriLabel(first: string, last: string) {
  const a = hijri(first);
  const b = hijri(last);
  if (a.month === b.month) return `${a.month} ${a.year}`;
  return a.year === b.year ? `${a.month} and ${b.month} ${b.year}` : `${a.month} ${a.year} and ${b.month} ${b.year}`;
}

const nextMonth = (first: string) => `${addDays(first, 32).slice(0, 7)}-01`;

export function TripCalendar() {
  const data = useData();
  const today = useToday();
  const [active, setActive] = useState("");
  const trips = data.trips.filter((t) => t.state !== "completed" && t.start > today).sort((a, b) => a.start.localeCompare(b.start));
  if (!trips.length) return null;

  // Only months that a trip touches, so quiet months do not push trips out of sight.
  const months = new Set<string>();
  for (const t of trips)
    for (let m = `${t.start.slice(0, 7)}-01`; m <= t.end; m = nextMonth(m)) months.add(m);
  const color = (t: Trip) => `c${trips.indexOf(t) % 4}`;

  return (
    <div className="cal" onMouseLeave={() => setActive("")}>
      {[...months].sort().map((first) => {
        const last = addDays(nextMonth(first), -1);
        const inMonth = trips.filter((t) => t.start <= last && t.end >= first);
        const offset = new Date(`${first}T00:00:00Z`).getUTCDay();
        return (
          <section className="month" key={first}>
            <h3>{monthYear(first)}</h3>
            <p className="small">{hijriLabel(first, last)}</p>
            {/* The list below gives the same dates as text, so screen readers skip the grid. */}
            <div className="grid7" aria-hidden="true">
              {WEEK.map((w) => <span className="wd" key={w}>{w}</span>)}
              {Array.from({ length: Number(dayNum(last)) }, (_, i) => {
                const day = addDays(first, i);
                const on = inMonth.filter((t) => t.start <= day && t.end >= day);
                return (
                  <div className="day" key={day} style={i === 0 ? { gridColumnStart: offset + 1 } : undefined}>
                    {on.map((t) => (
                      <Link
                        key={t.id} href={`/schedules/${t.id}`} tabIndex={-1} title={t.name} onMouseEnter={() => setActive(t.id)}
                        className={["run", color(t), day === t.start && "from", day === t.end && "to", active && active !== t.id && "dim"].filter(Boolean).join(" ")}
                      />
                    ))}
                    <span className={on.length ? "num on" : "num"}>
                      {i + 1}
                      {on.some((t) => day === t.start || day === t.end) && <Icon kind="flight" />}
                    </span>
                  </div>
                );
              })}
            </div>
            <ul>
              {inMonth.map((t) => (
                <li key={t.id} onMouseEnter={() => setActive(t.id)}>
                  <span className={`key ${color(t)}`} />
                  <div>
                    <Link href={`/schedules/${t.id}`}>{t.name}</Link>
                    <p className="small">{shortDate(t.start)} to {shortDate(t.end)}, {nights(t.start, t.end)} nights</p>
                    <Slots data={data} trip={t} />
                  </div>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
