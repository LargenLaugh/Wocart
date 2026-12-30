import { detectLocale } from "@/i18n/config";
import { makeT as coreMakeT, type Translate } from "@/i18n/core";
import type { Dict } from "@/i18n/dictionaries";
import { STUDIO_MANIFEST_ZH_CN, STUDIO_UI_ZH_CN } from "./studio-zh-cn";

function isStudioDict(dict: Dict): boolean {
  return (
    dict.title === "Studio" &&
    typeof dict.page === "object" &&
    dict.page !== null &&
    typeof dict.publish === "object" &&
    dict.publish !== null &&
    typeof dict.sections === "object" &&
    dict.sections !== null
  );
}

export function extensionMakeT(localeDict: Dict, englishDict: Dict, locale = "en"): Translate {
  if (detectLocale() === "zh-CN" && isStudioDict(englishDict)) {
    return coreMakeT(STUDIO_UI_ZH_CN, englishDict, "zh-CN");
  }
  return coreMakeT(localeDict, englishDict, locale);
}

function translateManifestNode(node: unknown, isManifestRoot: boolean): unknown {
  if (Array.isArray(node)) {
    return node.map((item) => translateManifestNode(item, false));
  }
  if (!node || typeof node !== "object") {
    return node;
  }
  const obj = node as Record<string, unknown>;
  if (
    !isManifestRoot &&
    typeof obj.en === "string" &&
    (typeof obj.ar === "string" || typeof obj.fr === "string") &&
    Object.hasOwn(STUDIO_MANIFEST_ZH_CN, obj.en)
  ) {
    return { ...obj, en: STUDIO_MANIFEST_ZH_CN[obj.en] };
  }
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (isManifestRoot && key === "content") {
      out[key] = value;
      continue;
    }
    out[key] = translateManifestNode(value, false);
  }
  return out;
}

export function localizeStudioManifest<T>(payload: T): T {
  if (!payload || typeof payload !== "object") return payload;
  const envelope = payload as Record<string, unknown>;
  const data = envelope.data;
  if (!data || typeof data !== "object") return payload;
  const dataObj = data as Record<string, unknown>;
  if (!dataObj.manifest || typeof dataObj.manifest !== "object") return payload;
  return {
    ...envelope,
    data: {
      ...dataObj,
      manifest: translateManifestNode(dataObj.manifest, true),
    },
  } as T;
}
