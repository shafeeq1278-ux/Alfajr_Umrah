const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...o });
const at = (d: string) => new Date(`${d}T00:00:00Z`);

export const longDate = (d: string) => fmt({ weekday: "short", day: "numeric", month: "long", year: "numeric" }).format(at(d));
export const shortDate = (d: string) => fmt({ day: "numeric", month: "short", year: "numeric" }).format(at(d));
export const dayNum = (d: string) => fmt({ day: "numeric" }).format(at(d));
export const monthYear = (d: string) => fmt({ month: "long", year: "numeric" }).format(at(d));
export const addDays = (d: string, n: number) => new Date(at(d).getTime() + n * 864e5).toISOString().slice(0, 10);
export const nights = (a: string, b: string) => Math.round((at(b).getTime() - at(a).getTime()) / 864e5);
export const money = (n: number) => `MVR ${n.toLocaleString("en-US")}`;

/** Today's date in the Maldives, whatever the visitor's own time zone is. */
export const today = (now = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "Indian/Maldives" }).format(now);
