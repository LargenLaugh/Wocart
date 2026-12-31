import { describe, expect, it, vi } from "vitest";
import { storefrontBinding } from "./storefront-binding";

const host = "shop.example.com";
const service = "example-worker";
const zone = "a".repeat(32);
const account = "b".repeat(32);
const env = {
  STOREFRONT_ACCOUNT_ID: account,
  STOREFRONT_WORKER: service,
  STOREFRONT_ZONES: JSON.stringify({ [host]: zone }),
  STOREFRONT_BINDING_TOKEN: "mock-key",
};
const binding = { service, hostname: host, zone_id: zone, enabled: true, environment: "production" };

function answer(...results: unknown[]) {
  return vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => {
    if (!results.length) throw new Error("unexpected call");
    const result = results.shift();
    return result instanceof Response ? result : Response.json({ success: true, result });
  });
}

describe("Cloudflare storefront bindings", () => {
  it("does nothing without a configured account, worker, secret and allowlisted host", async () => {
    const send = answer();
    for (const patch of [
      { STOREFRONT_ZONES: "{" },
      { STOREFRONT_ZONES: "{}" },
      { STOREFRONT_BINDING_TOKEN: "" },
      { STOREFRONT_ACCOUNT_ID: "../x" },
      { STOREFRONT_WORKER: "" },
      { STOREFRONT_ZONES: JSON.stringify({ [host]: "../../x" }) },
    ]) {
      expect(await storefrontBinding({ ...env, ...patch }, host, true, send)).toBe("unconfigured");
    }
    for (const bad of [
      "xshop.example.com",
      "shop.example.com.evil.org",
      "app.example.com",
      "shop.example.com:80",
      "https://shop.example.com",
    ]) {
      expect(await storefrontBinding(env, bad, true, send)).toBe("unconfigured");
    }
    expect(send).not.toHaveBeenCalled();
  });

  it("never attaches on a status request", async () => {
    const send = answer([], []);
    expect(await storefrontBinding(env, host, false, send)).toBe("unbound");
    expect(send.mock.calls.map(([url, init]) => [url, init?.method])).toEqual([
      ["https://api.cloudflare.com/client/v4/accounts/" + account + "/workers/domains?hostname=" + host, "GET"],
      ["https://api.cloudflare.com/client/v4/zones/" + zone + "/dns_records?name=" + host, "GET"],
    ]);
  });

  it("recognizes only an exact enabled production worker and never reassigns another worker", async () => {
    for (const other of [
      { service: "other" },
      { hostname: "other.example.com" },
      { zone_id: "c".repeat(32) },
      { enabled: false },
      { environment: "staging" },
    ]) {
      const send = answer([{ ...binding, ...other }]);
      expect(await storefrontBinding(env, host, true, send)).toBe("conflict");
      expect(send).toHaveBeenCalledTimes(1);
    }
    const send = answer([binding]);
    expect(await storefrontBinding(env, host.toUpperCase(), true, send)).toBe("bound");
    expect(send).toHaveBeenCalledTimes(1);
  });

  it("refuses an existing DNS record without attempting to overwrite it", async () => {
    const send = answer([], [{ type: "CNAME", name: host }]);
    expect(await storefrontBinding(env, host, true, send)).toBe("conflict");
    expect(send.mock.calls.map(([, init]) => init?.method)).toEqual(["GET", "GET"]);
  });

  it("attaches only on explicit request then verifies the authoritative worker assignment", async () => {
    const send = answer([], [], binding, [binding]);
    expect(await storefrontBinding(env, host, true, send)).toBe("bound");
    expect(send.mock.calls.map(([, init]) => init?.method)).toEqual(["GET", "GET", "PUT", "GET"]);
    const [url, init] = send.mock.calls[2]!;
    expect(url).toBe("https://api.cloudflare.com/client/v4/accounts/" + account + "/workers/domains");
    expect(JSON.parse(String(init?.body))).toEqual({ hostname: host, service, zone_id: zone, enabled: true });
    for (const [, options] of send.mock.calls) {
      expect(new Headers(options?.headers).get("Authorization")).toBe("Bearer mock-key");
      expect(options?.redirect).toBe("manual");
    }
  });

  it("fails closed when Cloudflare fails or returns an incomplete, malformed or mismatched answer", async () => {
    for (const failure of [
      new Response(null, { status: 302 }),
      Response.json({ success: false, result: [] }),
      Response.json({ success: true, result: [], result_info: { total_count: 1 } }),
      {},
    ]) {
      const send = answer(failure);
      expect(await storefrontBinding(env, host, true, send)).toBe("error");
      expect(send).toHaveBeenCalledTimes(1);
    }
    expect(await storefrontBinding(env, host, true, answer([], [], { ...binding, hostname: "x.example.com" }))).toBe("error");
    expect(await storefrontBinding(env, host, true, answer([], [], binding, []))).toBe("error");
    expect(await storefrontBinding(env, host, true, answer([], [], binding, [{ ...binding, service: "other" }]))).toBe("conflict");
    expect(await storefrontBinding(env, host, true, answer())).toBe("error");
  });
});
