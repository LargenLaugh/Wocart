import { z } from "@hono/zod-openapi";
import { hasAtMostDecimals } from "../../../cod-shared/i18n/currency";

export function moneyNumber(options: { min?: number; max?: number; message?: string } = {}) {
  const { min = 0, max, message } = options;
  let schema = z.number().min(min, message);
  if (max !== undefined) schema = schema.max(max);
  return schema.refine((value) => hasAtMostDecimals(value, 2), "At most 2 decimal places");
}
