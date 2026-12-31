const expected = new Map([
  ["/@wocart/storefront/dist/tracking.js", 3],
  ["/@wocart/storefront/dist/tags/posthog.js", 5],
]);

export function storefrontCurrency() {
  return {
    name: "storefront-event-currency",
    enforce: "pre",
    transform(code, id) {
      const file = id.split("?")[0].replaceAll("\\", "/");
      for (const [suffix, count] of expected) {
        if (!file.endsWith(suffix)) continue;
        const marker = "currency: CURRENCY";
        if (code.split(marker).length - 1 !== count) {
          throw new Error("Review the storefront SDK currency patch for " + suffix);
        }
        return {
          code: code.replaceAll(marker, "currency: host.document?.documentElement?.dataset?.storeCurrency || CURRENCY"),
          map: null,
        };
      }
    },
  };
}
