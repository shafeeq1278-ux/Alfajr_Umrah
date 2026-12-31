import type { Metadata } from "next";
import { Departures, PastTrips } from "@/components/departures";
import { TripCalendar } from "@/components/trip-calendar";

export const metadata: Metadata = { title: "Schedules" };

export default function Schedules() {
  return (
    <>
      <div className="dark stars"><div className="wrap pagehead">
        <h1>Schedules</h1>
        <p className="lead">Open a trip to see its flights, hotels and what happens each day.</p>
      </div></div>
      <section className="band"><div className="wrap">
        <div className="bandhead">
          <h2>Trip calendar</h2>
          <p className="small">Planes mark the days you leave and return. Hijri months are approximate.</p>
        </div>
        <TripCalendar />
        <h2 style={{ marginBlock: "64px 28px" }}>Upcoming trips</h2>
        <Departures />
      </div></section>
      <section className="band sky"><div className="wrap">
        <h2 style={{ marginBottom: 28 }}>Past trips</h2>
        <PastTrips />
      </div></section>
    </>
  );
}
