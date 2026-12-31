"use server";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { alertsOn, sendTest } from "@/lib/alert";
import { STAGE_LABEL } from "@/lib/booking";
import { hasDatabase } from "@/lib/db";
import * as repo from "@/lib/repo";
import { COOKIE, isStaff, staffPassword, visitorKey } from "@/lib/server";
import { passwordMatches, SESSION_HOURS, signSession } from "@/lib/session";
import type { Stage } from "@/lib/types";
import { cleanPackage, cleanTestimony, cleanTrip, text } from "@/lib/validate";

type Outcome = repo.Outcome;
const fail = (error: string): Outcome => ({ ok: false, error });

export async function signIn(password: unknown): Promise<Outcome> {
  if (!hasDatabase()) return fail("The database is not connected yet.");
  const key = await visitorKey("login");
  if (!(await repo.allowAttempt(key, 10, 15))) return fail("Too many tries. Please wait 15 minutes and try again.");
  if (!passwordMatches(text(password, 200), staffPassword())) return fail("That password is not right.");
  await repo.clearAttempts(key);
  (await cookies()).set(COOKIE, signSession(staffPassword()), {
    httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", path: "/", maxAge: SESSION_HOURS * 3600,
  });
  return { ok: true };
}

export async function signOut(): Promise<Outcome> {
  (await cookies()).delete(COOKIE);
  return { ok: true };
}

/** Every change goes through here, so none can skip the login check. */
async function change(work: () => Promise<Outcome>): Promise<Outcome> {
  if (!(await isStaff())) return fail("You have been signed out. Open this page in a new tab, sign in, then try again here.");
  const result = await work();
  if (result.ok) revalidatePath("/", "layout");
  return result;
}

const saveClean = <T>(clean: T | string, save: (value: T) => Promise<Outcome>) =>
  change(async () => (typeof clean === "string" ? fail(clean) : save(clean)));

export async function sendTestAlert() {
  return change(async () => {
    if (!alertsOn()) return fail("Email alerts are not set up yet.");
    const error = await sendTest(randomUUID());
    if (error) console.error(`Test email failed. ${error}`);
    await repo.saveAlertError(error);
    return error ? fail(`The test email was not sent. ${error}`) : { ok: true };
  });
}

export async function changeStage(ref: unknown, stage: unknown) {
  return change(async () =>
    typeof stage === "string" && Object.hasOwn(STAGE_LABEL, stage) ? repo.changeStage(text(ref, 20), stage as Stage) : fail("Please choose a status."));
}
export async function changeNote(ref: unknown, note: unknown) {
  return change(() => repo.changeNote(text(ref, 20), text(note, 400)));
}
export async function deleteApplication(ref: unknown) {
  return change(() => repo.deleteApplication(text(ref, 20)));
}
export async function saveTrip(value: unknown) {
  return saveClean(cleanTrip(value), (t) => repo.saveTrip({ ...t, id: t.id || `trip-${randomUUID().slice(0, 8)}` }));
}
export async function deleteTrip(id: unknown) {
  return change(() => repo.deleteTrip(text(id, 100)));
}
export async function savePackage(value: unknown) {
  return saveClean(cleanPackage(value), (p) => repo.savePackage({ ...p, id: p.id || `package-${randomUUID().slice(0, 8)}` }));
}
export async function deletePackage(id: unknown) {
  return change(() => repo.deletePackage(text(id, 100)));
}
export async function addTestimony(value: unknown) {
  return saveClean(cleanTestimony(value), (t) => repo.addTestimony({ ...t, id: randomUUID() }));
}
export async function deleteTestimony(id: unknown) {
  return change(() => repo.deleteTestimony(text(id, 100)));
}
