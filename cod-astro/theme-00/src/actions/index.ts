// Astro requires actions in src/actions/index.ts. This file is framework
// wiring only: the action name, the form acceptance and the SDK's input
// whitelist. Everything decision-bearing — the whitelist, the
// basket-or-product rule, attribution forwarding, the wire body and what each
// answer means — lives in @wocart/storefront/astro. A refused order is an
// answer the page words (theme/pages/order-outcome.ts), not a failure.
import { z } from "zod";
import { INTERNATIONAL_MARKETS } from "@/theme/market";
import { defineAction } from "astro:actions";
import { storefrontPath } from "@wocart/storefront";
import { continuePayment, continuePaymentInput, lookupOrder, orderLookupInput, placeOrder, placeOrderInput } from "@wocart/storefront/astro";
import { getStoreClient } from "@/theme/sdk";

const marketInput = placeOrderInput.extend({
  marketingOptIn: z.literal("yes").optional(),
  countryCode: z.enum(INTERNATIONAL_MARKETS).optional(),
  postalCode: z.string().trim().min(1).max(20).optional(),
  city: z.string().trim().min(1).max(120).optional(),
  region: z.string().trim().max(120).optional(),
  phone: z.string().trim().min(6).max(32),
  wilayaId: placeOrderInput.shape.wilayaId.optional(),
  communeId: placeOrderInput.shape.communeId.optional(),
}).superRefine((data, ctx) => {
  if (!data.countryCode) {
    for (const key of ["phone", "wilayaId", "communeId"] as const) {
      if (!placeOrderInput.shape[key].safeParse(data[key]).success)
        ctx.addIssue({ code: "custom", path: [key], message: "Invalid field" });
    }
    return;
  }
  for (const key of ["postalCode", "city", "address"] as const) {
    if (!data[key]?.trim()) ctx.addIssue({ code: "custom", path: [key], message: "Required" });
  }
});

function orderContext(request: Request, config: { ga4MeasurementId?: string } | undefined, choice?: string) {
  const cookies = request.headers.get("cookie")?.split(/;\s*/) ?? [];
  const consent = config?.ga4MeasurementId && cookies.includes("wc_ga4_choice=" + config.ga4MeasurementId);
  const cookie = consent ? cookies.find((pair) => pair.startsWith("wc_ga4="))?.slice(7) : undefined;
  const match = /^(\d{1,12}\.\d{1,12})(?:\.(\d{10}))?$/.exec(cookie ?? "");
  return {
    sourceDomain: new URL(request.url).host,
    marketingOptIn: choice === "yes",
    ...(match && { analytics: { clientId: match[1], sessionId: match[2] } }),
  };
}

export const server = {
  placeOrder: defineAction({
    accept: "form",
    input: marketInput,
    handler: (input, context) => placeOrder({ ...input, ...orderContext(context.request, context.locals.store.config, input.marketingOptIn) } as Parameters<typeof placeOrder>[0], context.request, context.locals.store.client, { paymentPage: context.locals.store.href(storefrontPath("payment")) }),
  }),

  // The payment page's buttons: pay again, or on delivery after all.
  continuePayment: defineAction({
    accept: "form",
    input: continuePaymentInput,
    handler: (input, context) => continuePayment(input, context.request, context.locals.store.client, { paymentPage: context.locals.store.href(storefrontPath("payment")) }),
  }),

  // A shopper following an order: the SDK words the outcome, and what was
  // asked comes back so a refused form keeps it.
  orderStatus: defineAction({
    accept: "form",
    input: orderLookupInput,
    handler: async (input, context) => ({ asked: input, lookup: await lookupOrder(input, context.request, getStoreClient()) }),
  }),
};
