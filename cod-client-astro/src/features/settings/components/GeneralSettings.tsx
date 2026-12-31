import { useState } from "react";
import { Store } from "lucide-react";
import { Input, Select } from "@/components/ui";
import { MARKET_ZONES, STORE_COUNTRIES, type StoreCountry } from "../../../../../cod-shared/i18n/markets";
import { useT, useLocale } from "@/i18n/react";
import { ImageUploader } from "@/features/uploads/components/ImageUploader";
import type { MediaImage } from "@/features/uploads/api";
import type { StoreConfig, UpdateStoreData } from "@/features/settings/types";
import { FieldRow, SettingsSection } from "@/features/settings/components/SettingsSection";
import { STORE_CURRENCIES, STORE_CURRENCY_INFO, defaultCurrencySymbol } from "../../../../../cod-shared/i18n/currency";

/** Who the store is, wherever it shows: its name, its logo, its currency and symbol, and its address on the web. */
export function GeneralSettings({
  storeConfig,
  onSave,
}: {
  storeConfig: StoreConfig;
  onSave: (payload: Pick<UpdateStoreData, "name" | "logoKey" | "currency" | "currencySymbol" | "domain" | "country" | "timezone" | "intlCheckout">) => Promise<void>;
}) {
  const t = useT("settings");
  const [name, setName] = useState(storeConfig.name);
  const [logo, setLogo] = useState<MediaImage | null>(storeConfig.logo);
  const locale = useLocale();
  const names = new Intl.DisplayNames(locale, { type: "region" });
  const [country, setCountry] = useState<StoreCountry>(storeConfig.country ?? "DZ");
  const [timezone, setTimezone] = useState(storeConfig.timezone ?? MARKET_ZONES[country]);
  const [geo, setGeo] = useState(storeConfig.intlCheckout?.geolocationEnabled ?? false);
  const [currency, setCurrency] = useState(storeConfig.currency);
  const [currencySymbol, setCurrencySymbol] = useState(storeConfig.currencySymbol);
  const [domain, setDomain] = useState(storeConfig.domain ?? "");

  return (
    <SettingsSection
      icon={Store}
      title={t("store.general_title")}
      subtitle={t("store.general_subtitle")}
      onSave={async () => {
        await onSave({
          name: name.trim() || storeConfig.name,
          logoKey: logo?.key ?? null,
          country, timezone, intlCheckout: { geolocationEnabled: geo && country !== "DZ" },
          currency,
          currencySymbol: currencySymbol.trim() || defaultCurrencySymbol(currency, storeConfig.lang),
          // Empty input clears the domain (links fall back to the deployment's
          // storefront URL); otherwise send the trimmed hostname.
          domain: domain.trim() === "" ? null : domain.trim(),
        });
      }}
    >
      <FieldRow label={t("store.name_label")}>
        <Input
          value={name}
          onChange={(event) => setName(event.currentTarget.value)}
          placeholder={t("store.name_placeholder")}
        />
      </FieldRow>
      <FieldRow label={t("store.logo_label")} help={t("store.logo_hint")}>
        <ImageUploader value={logo} onChange={setLogo} alt={name} shape="logo" />
      </FieldRow>
      <FieldRow label={t("store.country")}>
        <Select value={country} className="max-w-64" onChange={(event) => {
          const next = event.currentTarget.value as StoreCountry;
          setCountry(next);
          setTimezone(MARKET_ZONES[next]);
        }}>
          {STORE_COUNTRIES.map(code => <option key={code} value={code}>{names.of(code)} ({code})</option>)}
        </Select>
      </FieldRow>
      <FieldRow label={t("store.timezone")}>
        <Select value={timezone} className="max-w-64" onChange={(event) => setTimezone(event.currentTarget.value)}>
          {Array.from(new Set([timezone, "UTC", ...Intl.supportedValuesOf("timeZone")])).map(zone => <option key={zone} value={zone}>{zone}</option>)}
        </Select>
      </FieldRow>
      {country !== "DZ" && <FieldRow label={t("store.geolocation")}>
        <input type="checkbox" aria-label={t("store.geolocation")} checked={geo} onChange={event => setGeo(event.currentTarget.checked)} />
      </FieldRow>}
      <FieldRow label={t("store.currency_label")} help={t("store.currency_hint")}>
        <Select
          value={currency}
          onChange={(event) => {
            const next = event.currentTarget.value;
            setCurrency(next);
            setCurrencySymbol(defaultCurrencySymbol(next, storeConfig.lang));
          }}
          className="max-w-64"
        >
          {STORE_CURRENCIES.map((code) => {
            const info = STORE_CURRENCY_INFO[code];
            return (
              <option key={code} value={code}>
                {code} — {info.defaultSymbol} ({info.name})
              </option>
            );
          })}
        </Select>
      </FieldRow>
      <FieldRow label={t("store.currency_symbol_label")} help={t("store.currency_symbol_hint")}>
        <Input
          value={currencySymbol}
          onChange={(event) => setCurrencySymbol(event.currentTarget.value)}
          maxLength={10}
          className="max-w-32"
        />
      </FieldRow>
      <FieldRow label={t("store.domain_label")} help={t("store.domain_hint")}>
        <Input
          value={domain}
          onChange={(event) => setDomain(event.currentTarget.value)}
          placeholder={t("store.domain_placeholder")}
          dir="ltr"
          spellCheck={false}
          autoComplete="off"
        />
      </FieldRow>
    </SettingsSection>
  );
}
