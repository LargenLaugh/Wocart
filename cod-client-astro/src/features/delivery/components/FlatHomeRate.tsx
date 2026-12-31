import { useLocale, useT } from "@/i18n/react";
import { formatMoney } from "@/lib/money";
import type { ShippingProfile } from "../types";

type Rate = Pick<ShippingProfile, "flatHomePrice" | "flatHomeEnabled">;

export function FlatHomeRate({ profile }: { profile: Rate }) {
  const t = useT("settings");
  const common = useT("common");
  const locale = useLocale();
  if (profile.flatHomeEnabled === false) return common("statuses.inactive");
  if (profile.flatHomePrice == null) return t("shipping.no_rates_configured");
  return <bdi>{formatMoney(profile.flatHomePrice, locale)}</bdi>;
}
