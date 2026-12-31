import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { SITE } from "@/lib/site";
import type { DetailKind } from "@/lib/types";

export const metadata: Metadata = {
  title: "About us",
  description: "Al Fajr Umrah takes pilgrims from the Maldives to Makkah and Madinah.",
};

// Company facts on this page were provided by Al Fajr. Add only confirmed ones.
const HELP: { kind: DetailKind; title: string; text: string }[] = [
  { kind: "flight", title: "Travel", text: "Flights from Malé, and transport between Makkah and Madinah." },
  { kind: "visa", title: "Visas", text: "Help with your documents and your Umrah visa." },
  { kind: "hotel", title: "Accommodation", text: "A place to stay in both holy cities." },
  { kind: "guide", title: "Guidance", text: "The steps of Umrah and the duas, to learn before you leave." },
];

const RECORD = [
  { figure: "2023", label: "Year we were established" },
  { figure: "25", label: "Trips completed successfully" },
  { figure: "500+", label: "Pilgrims served" },
];

export default function About() {
  return (
    <>
      <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
        <clipPath id="arch" clipPathUnits="objectBoundingBox"><path d="M0 1V.42C0 .22.3.16.5 0 .7.16 1 .22 1 .42V1z" /></clipPath>
      </svg>
      <section className="dark stars"><div className="wrap about-top">
        <div className="stack">
          <h1>Guiding Maldivian pilgrims since 2023</h1>
          <p className="lead">Al Fajr Umrah takes pilgrims from the Maldives to Makkah and Madinah. We look after the arrangements, so that you can give your attention to worship.</p>
          <div className="row"><Link className="btn" href="/schedules">See our trips</Link><Link className="btn line" href="/contact">Contact us</Link></div>
        </div>
        <Image src="/images/kaaba-night.jpg" alt="Pilgrims around the Kaaba at night, with the lit arches and minarets of Masjid al-Haram behind" width={960} height={720} sizes="(max-width: 860px) 90vw, 460px" priority />
      </div></section>

      <section className="record-band" aria-label="Our record"><div className="wrap">
        <dl>{RECORD.map((r) => <div key={r.label}><dt>{r.label}</dt><dd>{r.figure}</dd></div>)}</dl>
      </div></section>

      <section className="band"><div className="wrap story">
        <h2>Named after the dawn</h2>
        <div className="stack">
          <p className="opening">Al Fajr means the dawn. It is the time of the first prayer of the day, when the night gives way to light.</p>
          <p>For many people, Umrah is a new beginning too. We want each pilgrim to set out prepared, with the journey arranged and the rites understood.</p>
          <p>You can choose a trip, apply for your whole family and follow your application on this website. If you would rather talk to someone, please call us on <a href={SITE.phoneHref}>{SITE.phone}</a>.</p>
        </div>
      </div></section>

      <section className="band sky"><div className="wrap">
        <div className="bandhead"><h2>What we take care of</h2><Link href="/packages">See what each package includes</Link></div>
        <dl className="details four">
          {HELP.map((h) => <div key={h.kind}><span className="badge"><Icon kind={h.kind} /></span><dt>{h.title}</dt><dd>{h.text}</dd></div>)}
        </dl>
      </div></section>

      <section className="band"><div className="wrap story">
        <div className="stack">
          <h2>Registration and licence</h2>
          <p className="small">Check these details before you pay any Umrah operator.</p>
        </div>
        <dl className="papers">
          <div><dt>Business registration number</dt><dd>{SITE.registration}</dd></div>
          <div>
            <dt>Umrah licence, issued by the Ministry of Islamic Affairs, Maldives</dt>
            <dd>{SITE.licence || <>XXXX-XXXX <span className="small">Number to be added</span></>}</dd>
          </div>
        </dl>
      </div></section>
    </>
  );
}
