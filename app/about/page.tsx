import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/icons";
import type { DetailKind } from "@/lib/types";

export const metadata: Metadata = {
  title: "About us",
  description: "Al Fajr Umrah takes pilgrims from the Maldives to Makkah and Madinah.",
};

// Only confirmed facts belong here. Add the company's history, team and licence once Al Fajr provides them.
const HELP: { kind: DetailKind; title: string; text: string }[] = [
  { kind: "flight", title: "Travel", text: "Flights from Malé, and transport between Makkah and Madinah." },
  { kind: "visa", title: "Visas", text: "Help with your documents and your Umrah visa." },
  { kind: "hotel", title: "Accommodation", text: "A place to stay in both holy cities." },
  { kind: "guide", title: "Guidance", text: "The steps of Umrah and the duas, to learn before you leave." },
];

export default function About() {
  return (
    <>
      <div className="dark stars"><div className="wrap pagehead">
        <h1>About Al Fajr Umrah</h1>
        <p className="lead">We take pilgrims from the Maldives to Makkah and Madinah.</p>
      </div></div>
      <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
        <clipPath id="arch" clipPathUnits="objectBoundingBox"><path d="M0 1V.42C0 .22.3.16.5 0 .7.16 1 .22 1 .42V1z" /></clipPath>
      </svg>
      <section className="band"><div className="wrap about">
        <div className="emblem"><Image src="/images/logo.png" alt="Al Fajr logo, with the Kaaba and a minaret in front of a golden sun" width={640} height={753} sizes="260px" /></div>
        <div className="stack">
          <h2>A journey that begins with dawn</h2>
          <p>Al Fajr means the dawn. It is the time of the first prayer of the day, when the night gives way to light.</p>
          <p>For many people, Umrah is a new beginning too. Our work is to look after the arrangements, so that you can give your attention to worship.</p>
          <p>You can choose a trip, apply for your whole family and follow your application on this website. If you would rather talk to someone, please call us.</p>
          <div className="row"><Link className="btn" href="/schedules">See our trips</Link><Link className="btn line" href="/contact">Contact us</Link></div>
        </div>
      </div></section>
      <section className="band sky"><div className="wrap">
        <h2 style={{ marginBottom: 32 }}>What we take care of</h2>
        <dl className="details pairs">
          {HELP.map((h) => <div key={h.kind}><span className="badge"><Icon kind={h.kind} /></span><dt>{h.title}</dt><dd>{h.text}</dd></div>)}
        </dl>
        <p style={{ marginTop: 32 }}>Each package is different. <Link href="/packages">See what each one includes</Link></p>
      </div></section>
    </>
  );
}
