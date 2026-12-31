import { expect, it, vi } from "vitest";
import { storefrontTracking } from "@wocart/storefront";

it.each(["HUF", "PLN", "EUR", "DKK", "USD", "DZD"])("uses the page currency %s for Meta and PostHog", (currency) => {
  const doc = document.implementation.createHTMLDocument();
  doc.documentElement.dataset.storeCurrency = currency;
  doc.head.innerHTML = '<meta name="wocart:pixel" content="1111111111">';
  const order = { eventId: "mock-order", value: 1490 };
  const tags = {
    posthog: {
      projectKey: "phc_" + "x".repeat(22), region: "eu", recordShare: 1,
      recordSessions: false, recordTypedText: false, captureClicks: false,
    },
  };
  for (const [key, payload] of Object.entries({
    tags, order, conversion: { ...order, pixelId: "1111111111", event: "Purchase" },
  })) {
    const script = doc.createElement("script");
    script.type = "application/json";
    script.setAttribute("data-wocart-" + key, "");
    script.textContent = JSON.stringify(payload);
    doc.body.append(script);
  }
  const fbq = vi.fn();
  const capture = vi.fn();
  const host = { document: doc, fbq, posthog: { __loaded: true, capture } };
  const tracker = storefrontTracking(host);
  const lines = [{ productId: "lamp", quantity: 1, unitPrice: 3600 }];
  tracker.start();
  tracker.productViewed({ productId: "lamp", price: 3600 });
  tracker.addedToCart(lines);
  tracker.checkoutStarted({ lines, value: 3600 });
  const meta = fbq.mock.calls.filter(([kind, , event]) => kind === "trackSingle" && event !== "PageView");
  expect(meta.map(([, , event, data]) => [event, data.currency])).toEqual(
    ["Purchase", "ViewContent", "AddToCart", "InitiateCheckout"].map((event) => [event, currency]),
  );
  expect(capture.mock.calls.map(([event, data]) => [event, data.currency])).toEqual(
    ["order_placed", "product_viewed", "added_to_cart", "checkout_started"].map((event) => [event, currency]),
  );
  doc.documentElement.dataset.storeCurrency = "EUR";
  tracker.productViewed({ productId: "lamp", price: 45 });
  expect(fbq.mock.calls.at(-1)?.[3]).toMatchObject({ value: 45, currency: "EUR" });
  expect(capture.mock.calls.at(-1)?.[1]).toMatchObject({ price: 45, currency: "EUR" });
});
