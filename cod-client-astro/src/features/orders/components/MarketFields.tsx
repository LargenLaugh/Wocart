import { Field, Input } from "@/components/ui";
import { useT } from "@/i18n/react";

export type Destination = { postalCode: string; city: string; region: string };

export function MarketFields({ country, value, onChange, error }: {
  country: string;
  value: Destination;
  onChange: (value: Destination) => void;
  error?: string;
}) {
  const t = useT("orders");
  return <>
    <Field label={t("form.country")}><Input value={country} readOnly /></Field>
    {(["postalCode", "city", "region"] as const).map(key =>
      <Field key={key} label={t(key === "postalCode" ? "form.postal_code" : key === "city" ? "form.city" : "form.region")}
        error={key !== "region" && !value[key].trim() ? error : undefined}>
        <Input value={value[key]} required={key !== "region"} maxLength={key === "postalCode" ? 20 : 120}
          onChange={event => onChange({ ...value, [key]: event.currentTarget.value })} />
      </Field>)}
  </>;
}
