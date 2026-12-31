"use client";
import Link from "next/link";
import { isBookable } from "@/lib/booking";
import { money, shortDate } from "@/lib/format";
import { useData, useToday } from "@/lib/store";
import type { Data, Package } from "@/lib/types";
import { Slots } from "./departures";
import { DETAILS, Icon } from "./icons";

const tripsFor = (data: Data, p: Package, day: string) =>
  data.trips.filter((t) => t.packageId === p.id && isBookable(t, day)).sort((a, b) => a.start.localeCompare(b.start));
const fromPrice = (data: Data, p: Package, day: string) => {
  const prices = tripsFor(data, p, day).map((t) => t.price);
  return prices.length ? money(Math.min(...prices)) : "";
};

export function Details({ pack }: { pack: Package }) {
  return (
    <dl className="details">
      {DETAILS.filter((d) => pack.details[d.kind]).map((d) => (
        <div key={d.kind}><span className="badge"><Icon kind={d.kind} /></span><dt>{d.label}</dt><dd>{pack.details[d.kind]}</dd></div>
      ))}
    </dl>
  );
}

export const NotIncluded = ({ pack }: { pack: Package }) => (
  <ul className="ticks no">{pack.excluded.map((x) => <li key={x}>{x}</li>)}</ul>
);

export function PackageLinks() {
  const data = useData();
  const day = useToday();
  return (
    <ul className="three packs">
      {data.packages.map((p) => (
        <li key={p.id}>
          <Link href={`/packages#${p.id}`}>
            <h3>{p.name}</h3>
            <p className="small">{p.summary}</p>
            <div className="icons">{DETAILS.filter((d) => p.details[d.kind]).map((d) => <Icon key={d.kind} kind={d.kind} />)}</div>
            <p>{fromPrice(data, p, day) ? <>From <strong>{fromPrice(data, p, day)}</strong></> : "New dates coming soon"}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function PackageList() {
  const data = useData();
  const day = useToday();
  return data.packages.map((p) => {
    const trips = tripsFor(data, p, day);
    return (
      <section className="pack" id={p.id} key={p.id}>
        <div className="stack">
          <h2>{p.name}</h2>
          <p>{p.summary}</p>
          {trips.length ? (
            <>
              <p className="from">From <b>{fromPrice(data, p, day)}</b> <span className="small">per person</span></p>
              <ul className="dates">
                {trips.map((t) => <li key={t.id}><Link href={`/schedules/${t.id}`}>{t.name}, {shortDate(t.start)}</Link><br /><Slots data={data} trip={t} /></li>)}
              </ul>
              <Link className="btn" href={`/apply?trip=${encodeURIComponent(trips[0].id)}`} aria-label={`Apply for ${p.name}`}>Apply</Link>
            </>
          ) : <p>New dates are coming soon. <Link href="/contact">Contact us</Link> to register your interest.</p>}
        </div>
        <div>
          <Details pack={p} />
          {p.excluded.length > 0 && <p className="small" style={{ marginTop: 28 }}><strong>Not included:</strong> {p.excluded.join(", ").toLowerCase()}.</p>}
        </div>
      </section>
    );
  });
}
