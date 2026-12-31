"use client";
import Image from "next/image";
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

// Packages added on the staff page take the next photo in turn.
const PHOTOS = [
  { src: "/images/package-day.jpg", alt: "The Kaaba and the courtyard of Masjid al-Haram by day" },
  { src: "/images/package-night.jpg", alt: "Pilgrims circling the Kaaba at night" },
  { src: "/images/package-madinah.jpg", alt: "The domes and minarets of the Prophet's Mosque in Madinah" },
];

export function Details({ pack }: { pack: Package }) {
  return (
    <dl className="items">
      {DETAILS.filter((d) => pack.details[d.kind]).map((d) => (
        <div key={d.kind}>
          <Image src={`/images/items/${d.kind}.jpg`} alt="" width={240} height={240} sizes="52px" />
          <dt>{d.label}</dt>
          <dd>{pack.details[d.kind]}</dd>
        </div>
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
      {data.packages.map((p, i) => (
        <li key={p.id}>
          <Link href={`/packages#${p.id}`}>
            <Image src={PHOTOS[i % PHOTOS.length].src} alt="" width={1100} height={733} sizes="(max-width: 860px) 95vw, 380px" />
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
  return (
    <div className="packgrid">
      {data.packages.map((p, i) => {
        const trips = tripsFor(data, p, day);
        const photo = PHOTOS[i % PHOTOS.length];
        return (
          <article className="pack" id={p.id} key={p.id}>
            <header className="dark">
              <Image src={photo.src} alt={photo.alt} width={1100} height={733} sizes="(max-width: 1125px) 95vw, 380px" priority={i < 3} />
              <h2>{p.name}</h2>
              {trips.length > 0 && <p>From <b>{fromPrice(data, p, day)}</b> per person</p>}
            </header>
            <div className="body">
              <p>{p.summary}</p>
              <Details pack={p} />
              {p.excluded.length > 0 && <p className="small"><strong>Not included:</strong> {p.excluded.join(", ").toLowerCase()}.</p>}
            </div>
            <div className="book">
              {trips.length ? (
                <>
                  <ul>
                    {trips.map((t) => <li key={t.id}><Link href={`/schedules/${t.id}`}>{shortDate(t.start)}</Link><Slots data={data} trip={t} /></li>)}
                  </ul>
                  <Link className="btn gold" href={`/apply?trip=${encodeURIComponent(trips[0].id)}`} aria-label={`Apply for ${p.name}`}>Apply</Link>
                </>
              ) : <p>New dates are coming soon. <Link href="/contact">Contact us</Link> to register your interest.</p>}
            </div>
          </article>
        );
      })}
    </div>
  );
}
