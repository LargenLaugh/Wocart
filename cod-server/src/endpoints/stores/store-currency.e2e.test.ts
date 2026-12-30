import { describe, it, expect, beforeAll, beforeEach, afterAll } from "vitest";
import { Miniflare } from "miniflare";
import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { drizzle } from "drizzle-orm/d1";
import { eq, sql } from "drizzle-orm";
import * as schema from "@/db/schema";
import type { AppDb } from "@/db";
import { getStoreConfig } from "../../../../cod-shared/queries/store";
import { updateStore } from "../../../../cod-shared/queries/stores";
import { createProduct } from "../../../../cod-shared/queries/products";
import { createVariant } from "../../../../cod-shared/queries/variants";
import { TEST_DELIVERY } from "@/test-utils/media";

const registry: Miniflare[] = [];
let db: AppDb;

beforeAll(async () => {
  const mf = new Miniflare({
    script: "export default { fetch() { return new Response('ok'); } }",
    modules: true,
    d1Databases: { DB: "store-currency-db" },
  });
  registry.push(mf);
  const d1 = await mf.getD1Database("DB");
  const dir = resolve(__dirname, "../../db/migrations");
  const prepared: D1PreparedStatement[] = [];
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    const statements = readFileSync(`${dir}/${file}`, "utf8")
      .split("--> statement-breakpoint")
      .flatMap((s) => s.split(/;\s*\n/))
      .map((s) => s.replace(/;+\s*$/, "").trim())
      .filter((s) => s.replace(/--[^\n]*/g, "").trim().length > 0);
    for (const statement of statements) prepared.push(d1.prepare(statement));
  }
  for (let i = 0; i < prepared.length; i += 50) {
    await d1.batch(prepared.slice(i, i + 50));
  }
  db = drizzle(d1 as unknown as D1Database, { schema }) as unknown as AppDb;
});

beforeEach(async () => {
  await db.delete(schema.productVariants);
  await db.delete(schema.products);
  await db.delete(schema.stores);
});

afterAll(async () => {
  for (const mf of registry) await mf.dispose();
});

const now = () => new Date().toISOString();
const uid = (prefix: string) => `${prefix}-${crypto.randomUUID().slice(0, 8)}`;

async function seedStore() {
  const id = uid("store");
  await db.run(sql`
    INSERT INTO stores (id, name, theme_id, lang, currency, currency_symbol,
                        reviews_enabled, cart_shipping_mode, created_at, updated_at)
    VALUES (${id}, 'Euro Store', 'theme-00', 'en', 'DZD', 'DA',
            1, 'highest', ${now()}, ${now()})
  `);
  return id;
}

describe("store currency updates and decimal persistence", () => {
  it("cascades currency updates to products and variants and exposes decimal thresholds in storefront config", async () => {
    const storeId = await seedStore();
    const product = await createProduct(
      db,
      {
        name: "Starter Kit",
        handle: uid("starter-kit"),
        currency: "DZD",
        price: 1900,
        type: "PHYSICAL",
        hasVariants: true,
        variantOptions: [{ name: "Size", values: [{ value: "M" }] }],
        inventory: 10,
        trackInventory: true,
        visibility: true,
        status: "ACTIVE",
        showInStore: true,
      },
      TEST_DELIVERY,
    );
    const variant = await createVariant(db, product!.id, {
      variations: { Size: "M" },
      currency: "DZD",
      price: 1900,
      sku: uid("SKU"),
      inventory: 10,
      isDefault: true,
      active: true,
      position: 0,
    });

    const updated = await updateStore(db, storeId, {
      currency: "EUR",
      currencySymbol: "€",
      freeShippingThreshold: 49.99,
    });
    expect(updated?.currency).toBe("EUR");
    expect(updated?.currencySymbol).toBe("€");
    expect(updated?.freeShippingThreshold).toBe(49.99);

    const productRow = await db.select().from(schema.products).where(eq(schema.products.id, product!.id)).get();
    const variantRow = await db.select().from(schema.productVariants).where(eq(schema.productVariants.id, variant!.id)).get();
    expect(productRow?.currency).toBe("EUR");
    expect(variantRow?.currency).toBe("EUR");

    const config = await getStoreConfig(db, storeId, TEST_DELIVERY);
    expect(config?.currency).toBe("EUR");
    expect(config?.currencySymbol).toBe("€");
    expect(config?.freeShippingThreshold).toBe(49.99);
  });

  it("round-trips EUR decimal product and variant prices in D1", async () => {
    await seedStore();
    const product = await createProduct(
      db,
      {
        name: "Ceramic Mug",
        handle: uid("ceramic-mug"),
        currency: "EUR",
        price: 19.99,
        compareAtPrice: 24.99,
        costPrice: 8.5,
        type: "PHYSICAL",
        hasVariants: true,
        variantOptions: [{ name: "Color", values: [{ value: "Sand" }] }],
        inventory: 20,
        trackInventory: true,
        visibility: true,
        status: "ACTIVE",
        showInStore: true,
      },
      TEST_DELIVERY,
    );
    const variant = await createVariant(db, product!.id, {
      variations: { Color: "Sand" },
      currency: "EUR",
      price: 19.99,
      compareAtPrice: 24.99,
      costPrice: 8.5,
      sku: uid("MUG"),
      inventory: 20,
      isDefault: true,
      active: true,
      position: 0,
    });

    const productRow = await db.select().from(schema.products).where(eq(schema.products.id, product!.id)).get();
    const variantRow = await db.select().from(schema.productVariants).where(eq(schema.productVariants.id, variant!.id)).get();
    expect(productRow?.currency).toBe("EUR");
    expect(productRow?.price).toBe(19.99);
    expect(productRow?.compareAtPrice).toBe(24.99);
    expect(productRow?.costPrice).toBe(8.5);
    expect(variantRow?.currency).toBe("EUR");
    expect(variantRow?.price).toBe(19.99);
    expect(variantRow?.compareAtPrice).toBe(24.99);
    expect(variantRow?.costPrice).toBe(8.5);
  });
});
