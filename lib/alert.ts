import { SITE } from "./site.ts";

// Emails the office through Resend. Without RESEND_API_KEY no email is sent.
// The email leaves out phone numbers and other details: staff read those after signing in.

export type Alert = { ref: string; name: string; trip: string; slots: number; waiting: boolean };
export type AlertStatus = "off" | "on" | "failing";

const key = () => (process.env.RESEND_API_KEY ?? "").trim();
export const alertsOn = () => key() !== "";

const oneLine = (s: string) => s.replace(/\s+/g, " ").trim();
const staffLink = () => {
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return host ? `https://${host}/staff` : "the staff page";
};

/** Returns an empty string when the email was accepted, or the reason it was not. */
async function send(subject: string, text: string, once: string, post: typeof fetch): Promise<string> {
  try {
    const response = await post("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key()}`, "Content-Type": "application/json", "Idempotency-Key": once },
      body: JSON.stringify({ from: "Al Fajr website <onboarding@resend.dev>", to: [SITE.email], subject, text }),
      signal: AbortSignal.timeout(10_000),
    });
    return response.ok ? "" : `Resend answered ${response.status}: ${(await response.text()).slice(0, 300)}`;
  } catch (e) {
    return `Resend could not be reached: ${e instanceof Error ? e.message : e}`;
  }
}

/** The reference makes a repeated send of one application arrive as a single email. */
export const sendAlert = (a: Alert, post: typeof fetch = fetch) =>
  send(
    `${a.waiting ? "Waiting list" : "New application"}: ${oneLine(a.name)}, ${oneLine(a.trip)}`,
    `${oneLine(a.name)} applied for ${oneLine(a.trip)}.\n\nReference: ${a.ref}\nSlots: ${a.slots}${a.waiting ? " (on the waiting list, because the trip is full)" : ""}\n\nSee the details: ${staffLink()}`,
    `application-${a.ref}`,
    post,
  );

export const sendTest = (id: string, post: typeof fetch = fetch) =>
  send("Test email from the Al Fajr website", `Email alerts are working. New applications will be announced here.\n\nStaff page: ${staffLink()}`, `test-${id}`, post);
