import type { Env } from "@/types/env";
import { BUILT } from "@/extensions";
import { openExtension } from "./gate";

export async function publicAnalytics(env: Env): Promise<{ ga4MeasurementId?: string }> {
  const entry = BUILT.get("ga4");
  if (!entry) return {};
  try {
    const access = await openExtension(entry, env);
    if (!access.ok || !access.values.secrets.get("API_SECRET")?.trim()) return {};
    const id = String(access.values.settings.measurementId ?? "").trim().toUpperCase();
    return /^G-[A-Z0-9]{4,20}$/.test(id) ? { ga4MeasurementId: id } : {};
  } catch {
    return {};
  }
}
