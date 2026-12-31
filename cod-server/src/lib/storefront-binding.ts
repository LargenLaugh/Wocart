export interface BindingConfig {
  STOREFRONT_BINDING_TOKEN?: string;
  STOREFRONT_ACCOUNT_ID?: string;
  STOREFRONT_WORKER?: string;
  STOREFRONT_ZONES?: string;
}

export type BindingStatus = "unconfigured" | "unbound" | "bound" | "conflict" | "error";

const identifier = /^[a-f0-9]{32}$/i;
const hostname = /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

type Outcome = {
  success?: boolean;
  result?: unknown;
  result_info?: { total_count?: number; total_pages?: number };
};

function matches(value: unknown, service: string, host: string, zone: string): boolean {
  if (!value || typeof value !== "object") return false;
  const row = value as Record<string, unknown>;
  return (
    row.hostname === host &&
    row.service === service &&
    row.zone_id === zone &&
    row.enabled === true &&
    (row.environment === undefined || row.environment === "production")
  );
}

export async function storefrontBinding(env: BindingConfig, host: string, attach: boolean, send = fetch): Promise<BindingStatus> {
  const token = env.STOREFRONT_BINDING_TOKEN?.trim();
  const account = env.STOREFRONT_ACCOUNT_ID?.trim();
  const service = env.STOREFRONT_WORKER?.trim();
  const raw = env.STOREFRONT_ZONES?.trim();
  if (!token || !account || !service || !raw || !identifier.test(account)) return "unconfigured";
  host = host.trim().toLowerCase();
  if (!hostname.test(host)) return "unconfigured";
  let zone: string;
  try {
    const zones = JSON.parse(raw);
    if (!zones || typeof zones !== "object" || !Object.hasOwn(zones, host)) return "unconfigured";
    zone = zones[host];
    if (typeof zone !== "string" || !identifier.test(zone)) return "unconfigured";
  } catch {
    return "unconfigured";
  }

  const domains = "/accounts/" + account + "/workers/domains";
  const call = async (path: string, data?: object) => {
    const response = await send("https://api.cloudflare.com/client/v4" + path, {
      method: data ? "PUT" : "GET",
      redirect: "manual",
      signal: AbortSignal.timeout(6_000),
      headers: {
        Authorization: "Bearer " + token,
        Accept: "application/json",
        ...(data ? { "Content-Type": "application/json" } : {}),
      },
      ...(data ? { body: JSON.stringify(data) } : {}),
    });
    if (!response.ok) throw new Error("Cloudflare request failed");
    const body = (await response.json()) as Outcome;
    if (body.success !== true || !body.result) throw new Error("Cloudflare response unavailable");
    return body;
  };
  const list = async (path: string) => {
    const { result, result_info: info } = await call(path);
    if (
      !Array.isArray(result) ||
      (info?.total_count !== undefined && info.total_count !== result.length) ||
      (info?.total_pages ?? 1) > 1
    )
      throw new Error("Incomplete Cloudflare response");
    return result;
  };
  const current = async () => {
    const items = await list(domains + "?hostname=" + encodeURIComponent(host));
    if (items.length === 0) return "unbound";
    return items.length === 1 && matches(items[0], service, host, zone) ? "bound" : "conflict";
  };
  try {
    const binding = await current();
    if (binding !== "unbound") return binding;
    const records = await list("/zones/" + zone + "/dns_records?name=" + encodeURIComponent(host));
    if (records.length) return "conflict";
    if (attach !== true) return "unbound";
    const attached = await call(domains, { hostname: host, service, zone_id: zone, enabled: true });
    if (!matches(attached.result, service, host, zone)) return "error";
    const verified = await current();
    return verified === "unbound" ? "error" : verified;
  } catch {
    return "error";
  }
}
