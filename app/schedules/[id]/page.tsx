import type { Metadata } from "next";
import { TripView } from "@/components/trip-view";

export const metadata: Metadata = { title: "Trip details" };

export default async function TripPage({ params }: { params: Promise<{ id: string }> }) {
  return <TripView id={(await params).id} />;
}
