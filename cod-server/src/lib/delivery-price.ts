import type { AppDb } from "@/db";
import { stores } from "@/db/schema";
import { ValidationError } from "@/lib/errors/classes";
import { ERROR_CODES } from "../../../cod-shared/errors/codes";
import { currencyDecimals, hasAtMostDecimals } from "../../../cod-shared/i18n/currency";

export async function checkDeliveryPrice(db: AppDb, price: number | null | undefined, field: "flatHomePrice" | "deliveryFee") {
  if (price == null || Number.isInteger(price)) return;
  const store = await db.select({ currency: stores.currency }).from(stores).limit(1).get();
  if (!hasAtMostDecimals(price, currencyDecimals(store?.currency))) {
    throw new ValidationError("Invalid delivery fee for this currency", ERROR_CODES.VALIDATION_FAILED, { field });
  }
}
