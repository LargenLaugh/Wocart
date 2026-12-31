import { sql } from "drizzle-orm";

/** Algeria keeps UTC+1 all year: a store's day starts at 23:00 UTC the evening before. */
export const STORE_UTC_OFFSET_HOURS = 1;

const DAY_MS = 86_400_000;

/** The store day `days` after `day` (before it when negative). */
export function addDays(day: string, days: number): string {
  return new Date(Date.parse(`${day}T00:00:00.000Z`) + days * DAY_MS).toISOString().slice(0, 10);
}

/** The store day after `day`. */
export function nextStoreDay(day: string): string {
  return addDays(day, 1);
}

export const DEFAULT_ZONE = "Africa/Algiers";

const clocks = new Map<string, Intl.DateTimeFormat>();

export function offsetMinutes(at: number, zone = DEFAULT_ZONE): number {
  if (zone === DEFAULT_ZONE) return 60;
  let clock = clocks.get(zone);
  if (!clock) {
    clock = new Intl.DateTimeFormat("en-US", { timeZone: zone, timeZoneName: "longOffset" });
    clocks.set(zone, clock);
  }
  const value = clock.formatToParts(at).find(part => part.type === "timeZoneName")?.value;
  if (value === "GMT") return 0;
  const match = /^GMT([+-])(\d{2}):(\d{2})$/.exec(value ?? "");
  if (!match) throw new RangeError("Invalid time zone offset");
  return (match[1] === "-" ? -1 : 1) * (Number(match[2]) * 60 + Number(match[3]));
}

export function storeDayStart(day: string, zone = DEFAULT_ZONE): string {
  const midnight = Date.parse(day + "T00:00:00.000Z");
  const first = midnight - offsetMinutes(midnight, zone) * 60000;
  return new Date(midnight - offsetMinutes(first, zone) * 60000).toISOString();
}

export function storeDayOf(instant: string, zone = DEFAULT_ZONE): string {
  const at = Date.parse(instant);
  return new Date(at + offsetMinutes(at, zone) * 60000).toISOString().slice(0, 10);
}

export function sqlOffset(column: string, zone: string, from: string, to: string) {
  const start = Date.parse(storeDayStart(from, zone));
  const end = Date.parse(storeDayStart(nextStoreDay(to), zone));
  let offset = offsetMinutes(start, zone);
  const cases: string[] = [];
  if (zone !== DEFAULT_ZONE) {
    for (let at = start; at < end; at += 7 * DAY_MS) {
      const limit = Math.min(at + 7 * DAY_MS, end);
      const next = offsetMinutes(limit, zone);
      if (offset === next) continue;
      let lo = at, hi = limit;
      while (hi - lo > 1) {
        const mid = Math.floor((lo + hi) / 2);
        if (offsetMinutes(mid, zone) === offset) lo = mid;
        else hi = mid;
      }
      cases.push("when " + column + " < '" + new Date(hi).toISOString() + "' then '" + offset + " minutes'");
      offset = next;
    }
  }
  const last = "'" + offset + " minutes'";
  return sql.raw(cases.length ? "case " + cases.join(" ") + " else " + last + " end" : last);
}

export const storeDateOf = (column: string, zone: string, from: string, to: string) =>
  sql<string>`date(${sql.raw(column)}, ${sqlOffset(column, zone, from, to)})`;
