import type { AppDb } from "../db/client";
import { stores } from "../db/schema";
import { DEFAULT_ZONE } from "./store-day";

export async function storeZone(db: AppDb) {
  const row = await db.select({ zone: stores.timezone }).from(stores).limit(1).get();
  return row?.zone ?? DEFAULT_ZONE;
}
