import type { Metadata } from "next";
import { ApplyForm } from "@/components/apply-form";

export const metadata: Metadata = { title: "Apply" };

export default async function Apply({ searchParams }: { searchParams: Promise<{ trip?: string | string[] }> }) {
  const { trip } = await searchParams;
  return (
    <>
      <div className="dark stars"><div className="wrap pagehead">
        <h1>Apply for a trip</h1>
        <p className="lead">One form covers everyone travelling with you. You pay nothing now.</p>
      </div></div>
      <ApplyForm initialTrip={typeof trip === "string" ? trip : ""} />
    </>
  );
}
