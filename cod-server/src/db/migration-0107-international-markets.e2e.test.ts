import { it, expect } from "vitest";
import { createTestD1 } from "@/test-utils/d1";

it("appends market data without changing existing stores, rates, customers or orders", async () => {
  const d1 = await createTestD1({ before: "0107_international_markets.sql" });
  const rows = async (table: string) => (await d1.raw.prepare("SELECT * FROM " + table + " ORDER BY id").all()).results;
  try {
    await d1.raw.batch([
      "INSERT INTO stores (id,name,created_at,updated_at) VALUES ('s','Shop','2026','2026')",
      "INSERT INTO shipping_profiles (id,name,is_default,created_at,updated_at) VALUES ('r','Home',1,'2026','2026')",
      "INSERT INTO customers (id,name,phone,wilaya,created_at) VALUES ('c','Test','0551234567','Alger','2026')",
      "INSERT INTO orders (id,order_number,customer_id,customer_name,phone,price,delivery_fee,cod_amount,status,created_at,updated_at) VALUES ('o','N1','c','Test','0551234567',1000,500,1500,'new','2026','2026')",
    ].map(stmt => d1.raw.prepare(stmt)));
    const defaults = {
      stores: { country: "DZ", timezone: "Africa/Algiers", intl_checkout_json: null },
      shipping_profiles: { flat_home_price: null, flat_home_enabled: 1, flat_pickup_price: null, flat_pickup_enabled: 0 },
      orders: { country_code: null, postal_code: null, region: null },
      customers: { country_code: null, postal_code: null, region: null, city: null },
    };
    const before = await Promise.all(Object.keys(defaults).map(rows));
    await d1.applyRemaining();
    for (const [i, [table, added]] of Object.entries(defaults).entries()) {
      expect(await rows(table)).toEqual(before[i]!.map(row => ({ ...row, ...added })));
    }
    expect((await d1.raw.prepare("PRAGMA foreign_key_check").all()).results).toEqual([]);
  } finally {
    await d1.dispose();
  }
}, 120_000);
