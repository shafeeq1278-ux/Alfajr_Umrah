import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Guidelines" };

const STEPS = [
  ["Enter ihram before the miqat", "Bathe, then men wear two white unstitched cloths and women wear modest everyday clothes without a face veil or gloves. Make your intention and say: Labbayk Allahumma 'umrah. Flying from Malé, you pass the miqat in the air, so be ready before your group leader's announcement."],
  ["Say the talbiyah", "Repeat it often on the way to Makkah, until you begin tawaf."],
  ["Perform tawaf", "Walk around the Kaaba seven times with it on your left, starting and ending at the Black Stone. Be in a state of wudu."],
  ["Pray two rak'ahs", "Pray behind Maqam Ibrahim, or anywhere in the mosque if it is crowded. Then drink Zamzam."],
  ["Perform sa'i", "Walk seven lengths between Safa and Marwah. Safa to Marwah is one length, so you finish at Marwah."],
  ["Cut your hair", "Men shave or shorten all their hair, and shaving is better. Women trim a fingertip's length. Your Umrah is complete and ihram ends."],
];
const AVOID = ["Cutting hair or nails", "Using perfume, including scented soap", "Hunting", "Marital relations and marriage contracts", "For men, fitted clothes and covering the head", "For women, a face veil and gloves"];
const PACK = ["Passport and printed copies", "Vaccination certificate", "Two sets of ihram for men", "Unscented soap and toiletries", "Comfortable sandals that are already worn in", "Regular medicine in its original packaging, with the prescription", "Small bag for shoes", "Refillable water bottle", "Phone charger and plug adapter"];

export default function Guidelines() {
  return (
    <>
      <div className="dark stars"><div className="wrap pagehead">
        <h1>Guidelines for pilgrims</h1>
        <p className="lead">What to prepare before you travel, and how Umrah is performed.</p>
        <nav className="chips" aria-label="On this page" style={{ marginTop: 26 }}>
          <a href="#documents">Documents and health</a><a href="#steps">Steps of Umrah</a><a href="#ihram">Ihram</a><a href="#packing">Packing</a><a href="#conduct">In the holy cities</a>
        </nav>
      </div></div>
      <div className="wrap band" style={{ maxWidth: 920 }}>
        <section id="documents" className="section stack">
          <h2>Documents and health</h2>
          <ul className="ticks">
            <li>A passport with at least six months left on it, and recent passport photos for the visa.</li>
            <li><strong>Meningitis vaccination.</strong> Every pilgrim needs an ACYW certificate, given at least 10 days before arrival. Conjugate vaccines count for five years and polysaccharide vaccines for three.</li>
            <li><strong>COVID-19 vaccination</strong> is required for people over 65, pregnant women and people with certain long-term illnesses.</li>
            <li>A seasonal flu vaccine is a sensible extra. Ask your doctor before travelling with a long-term illness.</li>
            <li>Rawdah visits in Madinah need a timed permit from the Nusuk app. Our team will help you set it up.</li>
          </ul>
          <p className="small">Vaccination rules: <a href="https://www.moh.gov.sa/en/HealthAwareness/Pilgrims-Health/Documents/Health-Regulations-Umrah-EN.pdf">Saudi Ministry of Health, Umrah health regulations</a>, read on 31 December 2026. Rules can change, so confirm with our office before you travel.</p>
        </section>
        <section id="steps" className="section">
          <h2>The steps of Umrah</h2>
          <ol className="steps">{STEPS.map(([t, d]) => <li key={t}><div><h3>{t}</h3><p>{d}</p></div></li>)}</ol>
          <p style={{ marginTop: 20 }}><Link href="/duas">Read the duas for each step</Link></p>
        </section>
        <section id="ihram" className="section">
          <h2>What to avoid in ihram</h2>
          <ul className="ticks no">{AVOID.map((x) => <li key={x}>{x}</li>)}</ul>
          <p className="small" style={{ marginTop: 14 }}>If you do one of these by mistake, or your period begins, speak with your group leader. They will explain what to do.</p>
        </section>
        <section id="packing" className="section">
          <h2>What to pack</h2>
          <ul className="ticks two" style={{ gap: "0 32px" }}>{PACK.map((x) => <li key={x}>{x}</li>)}</ul>
        </section>
        <section id="conduct" className="section">
          <h2>In the holy cities</h2>
          <ul className="ticks">
            <li>Go to the mosque early, and agree on a meeting point with your family.</li>
            <li>Do not push to reach the Black Stone. Pointing towards it is enough.</li>
            <li>Drink water often, rest at midday and wear a mask in heavy crowds.</li>
            <li>Keep the hotel card and your group leader&apos;s number with you.</li>
            <li>Be patient with others, and keep phones and photos from distracting you or them.</li>
          </ul>
        </section>
      </div>
    </>
  );
}
