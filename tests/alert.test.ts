import assert from "node:assert/strict";
import { test } from "node:test";
import { sendAlert } from "../lib/alert.ts";

process.env.RESEND_API_KEY = "re_test";
const alert = { ref: "AF-ABC234", name: "Aisha\nBcc: x@example.com", trip: "January Umrah", slots: 2, waiting: true };

test("an alert goes to the office once per application, on one subject line", async () => {
  const calls: { headers: Record<string, string>; body: { to: string[]; subject: string; text: string } }[] = [];
  const post = (async (_: unknown, init: RequestInit) => {
    calls.push({ headers: init.headers as Record<string, string>, body: JSON.parse(init.body as string) });
    return new Response("{}");
  }) as typeof fetch;
  assert.equal(await sendAlert(alert, post), "");
  assert.deepEqual(calls[0].body.to, ["alfajrmv@gmail.com"]);
  assert.equal(calls[0].body.subject, "Waiting list: Aisha Bcc: x@example.com, January Umrah");
  assert.match(calls[0].body.text, /AF-ABC234/);
  assert.equal(calls[0].headers["Idempotency-Key"], "application-AF-ABC234");
});

test("a refused or unreachable email service gives a reason and never throws", async () => {
  assert.match(await sendAlert(alert, (async () => new Response("no", { status: 403 })) as typeof fetch), /403: no/);
  assert.match(await sendAlert(alert, (async () => { throw new Error("offline"); }) as typeof fetch), /offline/);
});
