import type { Metadata } from "next";
import { Track } from "@/components/track";

export const metadata: Metadata = { title: "Track an application" };

export default async function TrackPage({ searchParams }: { searchParams: Promise<{ ref?: string | string[] }> }) {
  const { ref } = await searchParams;
  return (
    <>
      <div className="dark stars"><div className="wrap pagehead">
        <h1>Track an application</h1>
        <p className="lead">Enter the reference from your application and the phone number you used.</p>
      </div></div>
      <Track initialRef={typeof ref === "string" ? ref : ""} />
    </>
  );
}
