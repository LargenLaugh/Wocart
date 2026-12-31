import { it, expect } from "vitest";
import { createTestD1 } from "@/test-utils/d1";

it("keeps existing company settings and leaves them out of external dispatch", async () => {
  const d1 = await createTestD1({ before: "0108_external_shipping.sql" });
  try {
    await d1.raw
      .prepare(
        "INSERT INTO delivery_companies(id,name,name_ar,code,provider,created_at,updated_at) VALUES ('legacy','Legacy','Legacy','old','yalidine','2026','2026')",
      )
      .run();
    const get = () => d1.raw.prepare("SELECT * FROM delivery_companies WHERE id='legacy'").first();
    const before = await get();
    await d1.applyRemaining();
    expect(await get()).toEqual({ ...before, external_tracking_template: null, external_priority: 0, external_default: 0 });
    expect((await d1.raw.prepare("PRAGMA foreign_key_check").all()).results).toEqual([]);
  } finally {
    await d1.dispose();
  }
}, 120000);
