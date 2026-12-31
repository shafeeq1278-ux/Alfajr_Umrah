"use server";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { alertsOn, sendAlert } from "@/lib/alert";
import { seatsNeeded } from "@/lib/booking";
import { hasDatabase } from "@/lib/db";
import { createApplication, saveAlertError, trackApplication } from "@/lib/repo";
import { withinLimit } from "@/lib/server";
import { SITE } from "@/lib/site";
import { cleanApplication, isUuid, text } from "@/lib/validate";

const fail = (error: string) => ({ ok: false as const, error });
const CLOSED = `Online applications are not open yet. Please call our office on ${SITE.phone}.`;
const BUSY = `Too many tries from this connection. Please wait a while, or call our office on ${SITE.phone}.`;

export async function sendApplication(value: unknown, requestId: unknown) {
  if (!hasDatabase()) return fail(CLOSED);
  const input = cleanApplication(value);
  if (typeof input === "string") return fail(input);
  if (!isUuid(requestId)) return fail("Please reload the page and try again.");
  if (!(await withinLimit("apply", 20, 60))) return fail(BUSY);
  const result = await createApplication(input, requestId);
  if (!result.ok) return result;
  const { ref, stage, trip } = result;
  revalidatePath("/", "layout");
  // Runs after the customer has their answer, so a slow or failed email never affects them.
  if (alertsOn())
    after(async () => {
      const error = await sendAlert({ ref, name: input.name, trip, slots: seatsNeeded(input), waiting: stage === "waitlist" });
      if (error) console.error(`Email alert for ${ref} failed. ${error}`);
      await saveAlertError(error);
    });
  return { ok: true as const, ref, stage };
}

export async function track(ref: unknown, phone: unknown) {
  if (!hasDatabase()) return fail(CLOSED);
  if (!(await withinLimit("track", 40, 15))) return fail(BUSY);
  const found = await trackApplication(text(ref, 20), text(phone, 25));
  return found ? { ok: true as const, found } : { ok: true as const, found: null };
}
