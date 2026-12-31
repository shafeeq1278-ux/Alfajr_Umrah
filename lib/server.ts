import { createHash } from "node:crypto";
import { cookies, headers } from "next/headers";
import { allowAttempt } from "./repo";
import { sessionIsValid } from "./session";

export const COOKIE = "alfajr_staff";
export const staffPassword = () => (process.env.STAFF_PASSWORD ?? "").trim();
export const isStaff = async () => sessionIsValid((await cookies()).get(COOKIE)?.value, staffPassword());

/** Vercel sets x-forwarded-for itself, so a visitor cannot choose it. Only a hash is stored. */
export async function visitorKey(action: string): Promise<string> {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "local";
  return `${action}:${createHash("sha256").update(`${action}:${ip}`).digest("base64url")}`;
}

export const withinLimit = async (action: string, limit: number, minutes: number) =>
  allowAttempt(await visitorKey(action), limit, minutes);
