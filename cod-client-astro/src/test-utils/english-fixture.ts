import { vi } from "vitest";
import type { Dict, Namespace } from "@/i18n/dictionaries";

vi.mock("@/i18n/config", async (original) => ({
  ...(await original<typeof import("@/i18n/config")>()),
  DEFAULT_LOCALE: "en",
}));

vi.mock("@/i18n/dictionaries", async (original) => {
  const fixtures = import.meta.glob<Dict>("../../locales/en/*.json", { eager: true, import: "default" });
  return {
    ...(await original<typeof import("@/i18n/dictionaries")>()),
    getDict: (_locale: string, namespace: Namespace) => fixtures[`../../locales/en/${namespace}.json`],
  };
});
