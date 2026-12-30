import { describe, expect, it } from "vitest";
import { updateStoreSchema } from "./validation";

const domain = (value: string) => updateStoreSchema.safeParse({ domain: value }).success;

describe("a store's domain", () => {
  it("is a public hostname", () => {
    expect(domain("shop.example.com")).toBe(true);
    expect(domain("my-shop.dz")).toBe(true);
  });

  it("is this machine for a local store, with or without a port", () => {
    expect(domain("localhost:4322")).toBe(true);
    expect(domain("127.0.0.1:4321")).toBe(true);
    expect(domain("localhost")).toBe(true);
  });

  it("never carries a scheme, a path or a bad port", () => {
    for (const value of ["https://shop.example.com", "shop.example.com/fr", "localhost:", "localhost:123456", "localhost:port", "example", "0.0.0.0:4321", "localhost.:4321"]) {
      expect(domain(value), value).toBe(false);
    }
  });
});

describe("a store's currency and free-shipping threshold", () => {
  it("accepts all supported store currencies and rejects unknown ones", () => {
    for (const currency of ["DZD", "HUF", "PLN", "EUR", "DKK", "USD"]) {
      expect(updateStoreSchema.safeParse({ currency }).success, currency).toBe(true);
    }
    expect(updateStoreSchema.safeParse({ currency: "GBP" }).success).toBe(false);
  });

  it("accepts integer and up-to-2-decimal thresholds >= 1, rejecting 0 and >2 decimals", () => {
    expect(updateStoreSchema.safeParse({ freeShippingThreshold: 49.99 }).success).toBe(true);
    expect(updateStoreSchema.safeParse({ freeShippingThreshold: 100 }).success).toBe(true);
    expect(updateStoreSchema.safeParse({ freeShippingThreshold: 0 }).success).toBe(false);
    expect(updateStoreSchema.safeParse({ freeShippingThreshold: 49.999 }).success).toBe(false);
  });
});
