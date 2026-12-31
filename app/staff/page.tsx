import type { Metadata } from "next";
import { SignIn } from "@/components/sign-in";
import { Staff } from "@/components/staff";
import { alertsOn } from "@/lib/alert";
import { hasDatabase } from "@/lib/db";
import { today } from "@/lib/format";
import { lastAlertFailed, readAll } from "@/lib/repo";
import { isStaff, staffPassword } from "@/lib/server";
import { MIN_PASSWORD } from "@/lib/session";
import { StoreProvider } from "@/lib/store";

export const metadata: Metadata = { title: "Staff" };
export const dynamic = "force-dynamic";

export default async function StaffPage() {
  const missing: string[] = [];
  if (!hasDatabase()) missing.push("Connect a database to this project in Vercel.");
  if (!staffPassword()) missing.push("Add a setting called STAFF_PASSWORD in Vercel.");
  else if (staffPassword().length < MIN_PASSWORD) missing.push(`Make STAFF_PASSWORD at least ${MIN_PASSWORD} characters long.`);
  if (missing.length || !(await isStaff())) return <SignIn missing={missing} />;
  const alerts = !alertsOn() ? "off" : (await lastAlertFailed()) ? "failing" : "on";
  return <StoreProvider data={await readAll()} live day={today()}><Staff alerts={alerts} /></StoreProvider>;
}
