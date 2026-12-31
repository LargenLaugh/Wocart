import { describe, it, expect } from "vitest";
import { normalizePhoneForCountry, samePhone } from "./phone";

describe("market phone identity", () => {
  it.each([
    ["HU", "06 30 123 4567", "+36301234567"],
    ["PL", "501-234-567", "+48501234567"],
    ["NL", "06 12345678", "+31612345678"],
    ["DK", "20 12 34 56", "+4520123456"],
    ["US", "(202) 555-0132", "+12025550132"],
  ])("%s normalizes domestic, international and 00 forms to one customer", (country, local, e164) => {
    for (const value of [local, e164, e164.replace("+","00")]) expect(normalizePhoneForCountry(value, country)).toBe(e164);
    expect(samePhone(e164, local)).toBe(true);
    expect(samePhone(e164, "+213551234567")).toBe(false);
    expect(samePhone(e164, local.slice(0, -1))).toBe(false);
    for (const bad of ["+213551234567", "12", "not-a-phone", local + "12345"]) expect(normalizePhoneForCountry(bad, country)).toBeNull();
  });
});
