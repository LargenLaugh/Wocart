/**
 * The storefront's same-origin API routes — the SDK's, bound to this theme.
 *
 * Each file under `src/pages/api/` exports one of these. What a route checks,
 * forwards and answers (the cross-origin check, the shopper's address, the
 * input bounds, the status a refusal gets) is the SDK's decision, made once
 * for every theme; this theme decides only that a request is served by its
 * own client, in the language of the page that asked (`locals.store`).
 */
import type { APIContext } from "astro";
import { z } from "zod";
import { createProxyEndpoint, createStorefrontRoutes } from "@wocart/storefront/astro";

const sdkRoutes = createStorefrontRoutes<APIContext>({
  client: (context) => context.locals.store.client,
});

export const routes = {
  ...sdkRoutes,
  revokeAnalytics: createProxyEndpoint({
    method: "POST",
    inputSchema: z.object({ client: z.string().regex(/^\d{1,12}\.\d{1,12}$/) }),
    forwardAttribution: true,
    client: async (request, headers) => (await import("./sdk")).revokeAnalytics(request, headers),
  }),
  geoReverse: createProxyEndpoint({
    method: "POST",
    inputSchema: z.object({
      lat: z.number().min(-90).max(90),
      lng: z.number().min(-180).max(180),
      locale: z.string().max(8).optional(),
    }),
    forwardAttribution: true,
    client: async (point, headers) => (await import("./sdk")).reverseAddress(point, headers),
  }),
};
