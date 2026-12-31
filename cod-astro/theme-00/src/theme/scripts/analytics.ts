import { REVOKE_ANALYTICS_PATH } from "../market";
import { onEachPage } from "@wocart/theme/lifecycle";
import { getCart } from "./cart";
import { cartItem, cleanLocation, subscribeAnalytics, trackAnalytics, type Item, type Listener } from "./analytics-events";

const COOKIE = "wc_ga4";
const CHOICE = "wc_ga4_choice";
const CLIENT = "wc_ga4_client";
const TTL = 180 * 86400;

let configured = "";
let layerReady = false;

const cookie = (key: string) => document.cookie.split("; ").find((part) => part.startsWith(key + "="))?.slice(key.length + 1) ?? "";

function writeCookie(key: string, value: string, age: number, domain?: string) {
  document.cookie = key + "=" + value + "; Path=/; SameSite=Lax; Max-Age=" + age +
    (age === 0 ? "; Expires=Thu, 01 Jan 1970 00:00:00 GMT" : "") +
    (domain ? "; Domain=" + domain : "") + (location.protocol === "https:" ? "; Secure" : "");
}

function clientId() {
  const existing = cookie(CLIENT);
  if (/^\d{1,12}\.\d{1,12}$/.test(existing)) return existing;
  const random = crypto.getRandomValues(new Uint32Array(2));
  const id = random.join(".");
  writeCookie(CLIENT, id, TTL);
  return id;
}

function prefix() {
  return "wc" + location.hostname.replace(/[^a-z0-9]/gi, "_");
}

function tag(..._args: unknown[]) {
  const host = window as Window & { dataLayer?: unknown[] };
  (host.dataLayer ??= []).push(arguments);
}

function deactivate(id: string) {
  Reflect.set(window, "ga-disable-" + id, true);
  const client = cookie(CLIENT);
  subscribeAnalytics();
  if (configured === id) {
    tag("consent", "update", { analytics_storage: "denied" });
    configured = "";
  }
  for (const key of [CLIENT, COOKIE]) writeCookie(key, "", 0);
  for (const token of document.cookie.split("; ")) {
    const name = token.split("=")[0]!;
    if (!name.startsWith(prefix() + "_")) continue;
    writeCookie(name, "", 0);
    writeCookie(name, "", 0, location.hostname);
  }
  if (/^\d{1,12}\.\d{1,12}$/.test(client)) {
    void fetch(REVOKE_ANALYTICS_PATH, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ client }),
      keepalive: true,
    }).catch(() => {});
  }
}

function init(id: string, currency: string): Listener {
  const allowed = () => cookie(CHOICE) === id;
  const client = clientId();
  const session = () => {
    if (!allowed()) return;
    const current = cookie(COOKIE);
    writeCookie(COOKIE, current.startsWith(client + ".") ? current : client, 1800);
    tag("get", id, "session_id", (sessionId: unknown) => {
      if (allowed() && cookie(CLIENT) === client && /^[1-9]\d{9}$/.test(String(sessionId))) {
        writeCookie(COOKIE, client + "." + sessionId, 1800);
      }
    });
  };
  const page = {
    page_location: cleanLocation(location.href),
    page_referrer: document.referrer ? new URL(document.referrer).origin + "/" : "",
    page_title: cleanLocation(location.href).split("?")[0]!.slice(location.origin.length),
  };
  if (configured !== id) {
    Reflect.set(window, "ga-disable-" + id, false);
    tag("consent", layerReady ? "update" : "default", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
    if (!layerReady) {
      tag("js", new Date());
      const script = document.createElement("script");
      script.async = true;
      script.referrerPolicy = "no-referrer";
      script.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
      document.head.appendChild(script);
      layerReady = true;
    }
    tag("config", id, {
      ...page,
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_domain: "none",
      cookie_prefix: prefix(),
      client_id: client,
    });
    configured = id;
  }
  return (name, items) => {
    if (!allowed() || configured !== id) return;
    session();
    const priced = items?.length && name !== "view_item_list" && name !== "select_item";
    tag("event", name, {
      ...page,
      send_to: id,
      source_domain: location.hostname,
      ...(items && { items: items.slice(0, 200), currency }),
      ...(priced && { value: Number(items.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)) }),
    });
  };
}

function fromCard(card: HTMLElement): Item {
  return { item_id: card.dataset.listItem!, item_name: (card.dataset.itemName ?? "").slice(0, 100), quantity: 1, price: Number(card.dataset.itemPrice) };
}

function product(detail: HTMLElement, selected = false): Item {
  const quantity = selected ? Number(document.querySelector<HTMLInputElement>("#qty-input")?.value) || 1 : 1;
  const variant = selected && document.querySelector<HTMLInputElement>("#variant-label-input")?.value;
  const price = selected ? document.querySelector<HTMLInputElement>("#price-input")?.value : undefined;
  return {
    item_id: detail.dataset.productId!,
    item_name: (detail.dataset.productName ?? "").slice(0, 100),
    ...(variant && { item_variant: variant.slice(0, 100) }),
    quantity,
    price: Number(price ?? detail.dataset.basePrice),
  };
}

function events(signal: AbortSignal) {
  trackAnalytics("page_view");
  const detail = document.querySelector<HTMLElement>("#page-data[data-product-id]");
  if (detail) trackAnalytics("view_item", [product(detail)]);
  const seen = new WeakSet<HTMLElement>();
  const recordList = () => {
    const cards = [...document.querySelectorAll<HTMLElement>("a[data-list-item]")].filter((card) => !seen.has(card) && !card.closest("[hidden]"));
    for (const card of cards) seen.add(card);
    for (let i = 0; i < cards.length; i += 200) trackAnalytics("view_item_list", cards.slice(i, i + 200).map(fromCard));
  };
  recordList();
  const listings = new MutationObserver(recordList);
  const main = document.querySelector("main");
  if (main) listings.observe(main, { subtree: true, childList: true, attributeFilter: ["hidden"] });
  document.addEventListener("click", (event) => {
    const card = event.target instanceof Element && event.target.closest<HTMLElement>("a[data-list-item]");
    if (card && !event.defaultPrevented) trackAnalytics("select_item", [fromCard(card)]);
  }, { signal });

  const basket = () => getCart().map((line) => cartItem(line));
  const drawer = document.getElementById("cart-drawer");
  const drawerState = new MutationObserver(() => {
    if (drawer && !drawer.hidden) trackAnalytics("view_cart", basket());
  });
  if (drawer) drawerState.observe(drawer, { attributeFilter: ["hidden"] });
  const form = document.querySelector<HTMLFormElement>("form[data-checkout]");
  if (form?.dataset.checkout === "basket") {
    const items = basket();
    if (items.length) trackAnalytics("begin_checkout", items);
  } else if (detail && form) {
    let started = false;
    const begin = () => {
      if (!started) trackAnalytics("begin_checkout", [product(detail, true)]);
      started = true;
    };
    form.addEventListener("focusin", begin, { signal });
    form.addEventListener("submit", begin, { signal });
  }
  signal.addEventListener("abort", () => {
    drawerState.disconnect();
    listings.disconnect();
    subscribeAnalytics();
  });
}

export function mountAnalytics() {
  if (window.self !== window.top) return;
  const root = document.querySelector<HTMLElement>("[data-ga4]");
  const id = root?.dataset.ga4;
  if (!root || !id || !/^G-[A-Z0-9]{4,20}$/.test(id)) {
    if (configured) Reflect.set(window, "ga-disable-" + configured, true);
    configured = "";
    writeCookie(COOKIE, "", 0);
    return;
  }
  const controls = new AbortController();
  const signal = controls.signal;
  const settings = root.querySelector<HTMLButtonElement>("[data-analytics-settings]")!;
  const choice = root.querySelector<HTMLElement>("#analytics-choice")!;
  function show(open: boolean) {
    choice.hidden = !open;
    settings.setAttribute("aria-expanded", String(open));
  }
  let tracking: AbortController | undefined;
  function enable() {
    if (tracking || cookie(CHOICE) !== id) return;
    tracking = new AbortController();
    subscribeAnalytics(init(id!, document.documentElement.dataset.storeCurrency ?? ""));
    events(tracking.signal);
  }
  root.hidden = false;
  settings.addEventListener("click", () => show(Boolean(choice.hidden)), { signal });
  root.querySelector("[data-analytics-allow]")!.addEventListener("click", () => {
    writeCookie(CHOICE, id, TTL);
    show(false);
    enable();
  }, { signal });
  root.querySelector("[data-analytics-deny]")!.addEventListener("click", () => {
    writeCookie(CHOICE, "off", TTL);
    show(false);
    tracking?.abort();
    tracking = undefined;
    deactivate(id);
  }, { signal });
  const choiceValue = cookie(CHOICE);
  show(choiceValue !== id && choiceValue !== "off");
  if (choiceValue === id) enable();
  else writeCookie(COOKIE, "", 0);
  return () => {
    controls.abort();
    tracking?.abort();
  };
}

onEachPage(mountAnalytics);
