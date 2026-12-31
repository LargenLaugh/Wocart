import { useStoreSummary } from "@/features/settings/useStoreSummary";
import type { Locale } from "@/i18n/config";
import { formatMoney } from "@/lib/money";

function StudioPrice({ amount, locale }: { amount: number; locale: Locale }) {
  const store = useStoreSummary();
  return <bdi className="block truncate text-xs font-normal text-muted-foreground">{store?.currency ? formatMoney(amount, locale) : amount}</bdi>;
}

export function studioProductCatalog<T>(payload: T, locale: Locale): T {
  if (!payload || typeof payload !== "object" || !("data" in payload)) return payload;
  const { data } = payload;
  if (!data || typeof data !== "object" || !("items" in data) || !Array.isArray(data.items)) return payload;
  const items = data.items.map((item) => {
    if (typeof item?.title !== "string" || !Number.isFinite(item.price)) return item;
    return {
      ...item,
      title: <>{item.title}<StudioPrice amount={item.price} locale={locale} /></>,
      price: null,
    };
  });
  return { ...payload, data: { ...data, items } };
}
