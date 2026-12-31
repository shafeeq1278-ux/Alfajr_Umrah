import { createHmac, timingSafeEqual } from "node:crypto";

// One staff password, kept in the STAFF_PASSWORD setting. The session is signed with that
// password, so changing it signs everyone out.

export const MIN_PASSWORD = 12;
export const SESSION_HOURS = 12;

const mac = (key: string, text: string) => createHmac("sha256", key).update(text).digest();

export const passwordMatches = (given: string, expected: string) =>
  expected.length >= MIN_PASSWORD && timingSafeEqual(mac("compare", given), mac("compare", expected));

export function signSession(password: string, now = Date.now()): string {
  const expires = String(now + SESSION_HOURS * 36e5);
  return `${expires}.${mac(password, `alfajr-staff:${expires}`).toString("base64url")}`;
}

export function sessionIsValid(token: string | undefined, password: string, now = Date.now()): boolean {
  const [expires, signature, extra] = (token ?? "").split(".");
  if (password.length < MIN_PASSWORD || !signature || extra !== undefined || !(Number(expires) > now)) return false;
  const given = Buffer.from(signature, "base64url");
  const wanted = mac(password, `alfajr-staff:${expires}`);
  return given.length === wanted.length && timingSafeEqual(given, wanted);
}
