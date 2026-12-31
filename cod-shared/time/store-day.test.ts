import { describe, expect, it } from "vitest";
import { addDays, storeDayOf, storeDayStart } from "./store-day";

describe("store-local calendar", () => {
  it.each([
    ["Europe/Warsaw", "2026-03-29", 23],
    ["Europe/Warsaw", "2026-10-25", 25],
    ["America/New_York", "2026-03-08", 23],
    ["America/New_York", "2026-11-01", 25],
    ["Africa/Algiers", "2026-03-29", 24],
  ])("uses %s midnight on %s", (zone, day, hours) => {
    const start = Date.parse(storeDayStart(day, zone));
    const end = Date.parse(storeDayStart(addDays(day, 1), zone));
    expect(end - start).toBe(hours * 3600000);
    expect(storeDayOf(new Date(start).toISOString(), zone)).toBe(day);
    expect(storeDayOf(new Date(end - 1).toISOString(), zone)).toBe(day);
    expect(storeDayOf(new Date(end).toISOString(), zone)).toBe(addDays(day, 1));
  });
});
