export const TRACKING_TOKEN = "{tracking_number}";

export function trackingLink(template: string | null | undefined, number: string) {
  if (
    !template ||
    !number ||
    !/^https:\/\/[^/?#{}\s]+(?:[/?#]|$)/i.test(template) ||
    /[{}\s\\]/.test(template.replaceAll(TRACKING_TOKEN, ""))
  )
    return null;
  try {
    const url = new URL(template.replaceAll(TRACKING_TOKEN, encodeURIComponent(number)));
    return url.protocol === "https:" && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

export interface ExternalCarrier {
  id: string;
  name: string;
  code: string;
  active: boolean;
  template: string;
  priority: number;
  isDefault: boolean;
}

export const EXTERNAL_STATUSES = ["delivered", "refused", "returned"] as const;
export const EXTERNAL_RESULTS = [
  "ok",
  "missing",
  "not_ready",
  "shipped",
  "duplicate",
  "conflict",
  "unavailable",
  "changed",
  "invalid_time",
  "invalid_status",
] as const;
export type ExternalResult = (typeof EXTERNAL_RESULTS)[number];
export type ExternalStatus = (typeof EXTERNAL_STATUSES)[number];
export interface ExternalRow {
  orderNumber: string;
  companyId: string;
  trackingNumber: string;
  dispatchedAt?: string;
  previous?: { shipmentId: string; companyId: string; trackingNumber: string };
}
