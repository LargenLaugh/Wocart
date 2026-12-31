import { afterEach, expect, it, vi } from "vitest";
import type { Env } from "@/types/env";
import { publicAnalytics } from "./ga4";

const { open, enabled } = vi.hoisted(() => ({ open: vi.fn(), enabled: new Map<string, unknown>() }));
vi.mock("@/extensions", () => ({ BUILT: enabled }));
vi.mock("./gate", () => ({ openExtension: open }));
afterEach(() => {
  enabled.clear();
  open.mockReset();
});

it("never opens an absent app and exposes nothing for disabled, broken, or incomplete settings", async () => {
  expect(await publicAnalytics({} as Env)).toEqual({});
  expect(open).not.toHaveBeenCalled();
  enabled.set("ga4", {});
  for (const gate of [
    { ok: false },
    { ok: true, values: { settings: { measurementId: "G-123456" }, secrets: new Map() } },
    { ok: true, values: { settings: { measurementId: "not-an-id" }, secrets: new Map([["API_SECRET", "example"]]) } },
  ]) {
    open.mockResolvedValue(gate);
    expect(await publicAnalytics({} as Env)).toEqual({});
  }
  open.mockRejectedValue(new Error("cannot open"));
  expect(await publicAnalytics({} as Env)).toEqual({});
});

it("publishes only the measurement ID", async () => {
  enabled.set("ga4", {});
  open.mockResolvedValue({ ok: true, values: {
    settings: { measurementId: " g-123456 " }, secrets: new Map([["API_SECRET", "example"]]),
  } });
  expect(await publicAnalytics({} as Env)).toEqual({ ga4MeasurementId: "G-123456" });
});
