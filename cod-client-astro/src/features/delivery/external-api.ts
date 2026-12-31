import { apiFetch } from "@/lib/api";
import type { ExternalCarrier, ExternalResult, ExternalRow, ExternalStatus } from "../../../../cod-shared/shipments/external";

export type { ExternalCarrier, ExternalResult, ExternalRow, ExternalStatus };
export interface DispatchRecord {
  id: string;
  orderId: string;
  orderNumber: string;
  companyId: string;
  carrier: string;
  trackingNumber: string;
  createdAt: string;
  state: ExternalStatus | "shipped";
}

async function request<T>(path: string, body?: unknown, method = "POST"): Promise<T> {
  return (
    await apiFetch<{ data: T }>(
      "/api/shipments/" + path,
      body
        ? {
            method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
          }
        : {},
    )
  ).data;
}

export const carriers = () => request<ExternalCarrier[]>("external-carriers");
export const saveCarrier = (item: ExternalCarrier) => {
  const { id, ...fields } = item;
  return id ? request<string>("external-carriers", item, "PATCH") : request<string>("external-carriers", fields);
};
export const records = (search: string, offset: number) =>
  request<DispatchRecord[]>(`external?${new URLSearchParams({ search, offset: String(offset) })}`);
export const dispatch = (rows: ExternalRow[], preview: boolean) => request<ExternalResult[]>("external", { rows, preview });
export const report = (orderNumbers: string[], status: ExternalStatus) =>
  request<ExternalResult[]>("external-status", { orderNumbers, status });
