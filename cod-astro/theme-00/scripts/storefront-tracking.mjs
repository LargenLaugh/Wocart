export function storefrontTrackingLink() {
  return {
    name: "storefront-tracking-link",
    enforce: "pre",
    transform(code, id) {
      if (!id.split("?")[0].replaceAll("\\", "/").endsWith("/@wocart/storefront/dist/schemas.js")) return;
      const marker = "tracking: z.object({ number: z.string(), carrier: z.string().nullable() }).nullable()";
      if (code.split(marker).length !== 2) throw new Error("Review storefront order tracking schema");
      return {
        code: code.replace(marker, "tracking: z.object({ number: z.string(), carrier: z.string().nullable(), url: z.string().optional() }).nullable()"),
        map: null,
      };
    },
  };
}
