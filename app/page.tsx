import Image from "next/image";
import Link from "next/link";
import { Departures, PastTrips, Testimonies } from "@/components/departures";
import { PackageLinks } from "@/components/packages";
import { EXPIATION } from "@/lib/duas";

export default function Home() {
  return (
    <>
      <section className="hero dark">
        <Image src="/images/kaaba-dusk.jpg" alt="Pilgrims performing tawaf around the Kaaba at dusk" fill sizes="100vw" priority />
        <div className="wrap">
          <h1>Travel for Umrah with Al Fajr</h1>
          <p>We take groups from the Maldives to Makkah and Madinah, with a guide beside you at every step.</p>
          <div className="row">
            <Link className="btn" href="/apply">Apply for a trip</Link>
            <Link className="btn line" href="/track">Track an application</Link>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <div className="bandhead"><h2>Next departures</h2><Link href="/schedules">See all schedules</Link></div>
          <Departures limit={3} />
        </div>
      </section>

      <section className="band sky">
        <div className="wrap">
          <div className="bandhead"><h2>What each package covers</h2><Link href="/packages">Compare packages</Link></div>
          <PackageLinks />
        </div>
      </section>

      <section className="band dark stars verse">
        <div className="wrap">
          <p className="ar" lang="ar">{EXPIATION}</p>
          <p className="say">One Umrah to the next is an expiation for what is between them.</p>
          <p className="small">The Prophet ﷺ, Sahih al-Bukhari 1773</p>
        </div>
      </section>

      <section className="band">
        <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
          <clipPath id="arch" clipPathUnits="objectBoundingBox"><path d="M0 1V.42C0 .22.3.16.5 0 .7.16 1 .22 1 .42V1z" /></clipPath>
        </svg>
        <div className="wrap split">
          <Image className="arch" src="/images/green-dome.jpg" alt="The Green Dome of the Prophet's Mosque in Madinah" width={720} height={540} sizes="(max-width: 860px) 100vw, 520px" />
          <div>
            <h2 style={{ marginBottom: 24 }}>From application to arrival</h2>
            <ol className="steps">
              <li><div><h3>Choose a trip and apply</h3><p>Add everyone travelling with you on one form. Your slots are held straight away.</p></div></li>
              <li><div><h3>Bring your documents</h3><p>Our office checks passports and vaccinations and arranges the visas.</p></div></li>
              <li><div><h3>Follow your progress</h3><p>Use your reference to see each stage, your flights and the daily itinerary.</p></div></li>
              <li><div><h3>Learn, then travel</h3><p>Read the steps of Umrah and practise the duas before you leave.</p></div></li>
            </ol>
          </div>
        </div>
      </section>

      <section className="band sky">
        <div className="wrap">
          <div className="bandhead"><h2>Past Umrah trips</h2><p className="small">Sample trips, to be replaced with your own</p></div>
          <PastTrips />
        </div>
      </section>

      <section className="band dark">
        <div className="wrap">
          <div className="bandhead"><h2>In our pilgrims&apos; words</h2></div>
          <Testimonies />
        </div>
      </section>
    </>
  );
}
