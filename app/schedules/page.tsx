import type { Metadata } from "next";
import { Departures, PastTrips } from "@/components/departures";

export const metadata: Metadata = { title: "Schedules" };

export default function Schedules() {
  return (
    <>
      <div className="dark stars"><div className="wrap pagehead">
        <h1>Schedules</h1>
        <p className="lead">Open a trip to see its flights, hotels and what happens each day.</p>
      </div></div>
      <section className="band"><div className="wrap">
        <h2 style={{ marginBottom: 28 }}>Upcoming trips</h2>
        <Departures />
      </div></section>
      <section className="band sky"><div className="wrap">
        <h2 style={{ marginBottom: 28 }}>Past trips</h2>
        <PastTrips />
      </div></section>
    </>
  );
}
