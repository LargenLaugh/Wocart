import { useSyncExternalStore } from "react";
import { currencyInfo, isStoreCurrency, type StoreCurrency } from "../../../cod-shared/i18n/currency";

export interface ActiveStoreCurrency {
  code: StoreCurrency;
  symbol: string;
  decimals: 0 | 2;
  symbolPosition: "prefix" | "suffix";
}

export interface StoreCurrencyInput {
  currency?: string | null;
  currencySymbol?: string | null;
}

const DEFAULT_CURRENCY: ActiveStoreCurrency = {
  code: "DZD",
  symbol: "DA",
  decimals: 0,
  symbolPosition: "suffix",
};

const SUMMARY_CACHE = "codflow:store-summary";

let current: ActiveStoreCurrency = DEFAULT_CURRENCY;
let hydrated = false;
const listeners = new Set<() => void>();

export function resolveStoreCurrency(summary?: StoreCurrencyInput | null): ActiveStoreCurrency {
  const rawCode = summary?.currency;
  if (!rawCode || !isStoreCurrency(rawCode)) return DEFAULT_CURRENCY;
  const info = currencyInfo(rawCode);
  const custom = summary?.currencySymbol?.trim();
  const symbol =
    info.code === "DZD"
      ? custom && custom !== "دج"
        ? custom
        : "DA"
      : custom || info.defaultSymbol;
  return {
    code: info.code,
    symbol,
    decimals: info.decimals,
    symbolPosition: info.symbolPosition,
  };
}

function hydrateFromStorage(): void {
  if (hydrated) return;
  hydrated = true;
  if (typeof sessionStorage === "undefined") return;
  try {
    const raw = sessionStorage.getItem(SUMMARY_CACHE);
    if (!raw) return;
    const parsed = JSON.parse(raw) as StoreCurrencyInput;
    if (parsed && (parsed.currency || parsed.currencySymbol)) {
      current = resolveStoreCurrency(parsed);
    }
  } catch {
    /* storage unavailable */
  }
}

export function activeStoreCurrency(): ActiveStoreCurrency {
  hydrateFromStorage();
  return current;
}

export function setActiveStoreCurrency(summary: StoreCurrencyInput | null): void {
  hydrated = true;
  const next = resolveStoreCurrency(summary);
  if (
    next.code === current.code &&
    next.symbol === current.symbol &&
    next.decimals === current.decimals &&
    next.symbolPosition === current.symbolPosition
  ) {
    return;
  }
  current = next;
  listeners.forEach((listener) => listener());
}

export function resetActiveStoreCurrency(): void {
  hydrated = false;
  current = DEFAULT_CURRENCY;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useStoreCurrency(): ActiveStoreCurrency {
  return useSyncExternalStore(subscribe, activeStoreCurrency, () => DEFAULT_CURRENCY);
}
