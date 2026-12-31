import { useEffect, useState } from "react";
import { Plus, Truck, ExternalLink } from "lucide-react";
import { Button, Card, Dialog, Field, Input, LinkButton, Select } from "@/components/ui";
import { useT } from "@/i18n/react";
import { notify } from "@/lib/notify";
import { canScope, useIdentity } from "@/features/auth/components/RequireAuth";
import { carriers, saveCarrier, type ExternalCarrier } from "../external-api";
import { trackingLink, TRACKING_TOKEN } from "../../../../../cod-shared/shipments/external";

export function useCarriers() {
  const [items, setItems] = useState<ExternalCarrier[]>([]);
  const [loading, setLoading] = useState(true);
  const t = useT("delivery_companies");
  async function reload() {
    try {
      setItems(await carriers());
    } catch {
      notify.error(t("external.failed"));
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    void reload();
  }, []);
  return { items, reload, loading };
}

export function CarrierSelect({
  items,
  value,
  onChange,
  optional = false,
}: {
  items: ExternalCarrier[];
  value: string;
  onChange: (id: string) => void;
  optional?: boolean;
}) {
  const t = useT("delivery_companies");
  return (
    <Field label={t("external.carrier")}>
      <Select value={value} onChange={(e) => onChange(e.currentTarget.value)}>
        <option value="">{t(optional ? "external.from_file" : "external.choose")}</option>
        {items
          .filter((i) => i.active)
          .map((item) => (
            <option key={item.id} value={item.id}>
              {item.name} · {item.code}
            </option>
          ))}
      </Select>
    </Field>
  );
}

export function CarrierEditor({
  item,
  onDone,
  onClose,
}: {
  item?: ExternalCarrier;
  onDone: (id: string) => void;
  onClose: () => void;
}) {
  const t = useT("delivery_companies");
  const [draft, set] = useState<ExternalCarrier>(
    item ?? { id: "", name: "", code: "", template: "", priority: 0, active: true, isDefault: false },
  );
  const [sample, setSample] = useState("");
  const [busy, setBusy] = useState(false);
  const link = trackingLink(draft.template.trim(), sample.trim());
  const invalid = Boolean(draft.template.trim() && !trackingLink(draft.template.trim(), "TEST"));
  async function save() {
    setBusy(true);
    try {
      const id = await saveCarrier(draft);
      notify.success(t("external.saved"));
      onDone(id);
    } catch {
      notify.error(t("external.save_error"));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Dialog
      title={t(item ? "external.edit" : "external.add")}
      onClose={onClose}
      preventClose={busy}
      footer={
        <Button
          onClick={save}
          disabled={
            busy ||
            !draft.name.trim() ||
            !/^[a-z0-9_-]{1,40}$/i.test(draft.code) ||
            !Number.isInteger(draft.priority) ||
            draft.priority < 0 ||
            draft.priority > 9999 ||
            invalid
          }
        >
          {t("external.save")}
        </Button>
      }
    >
      <div className="space-y-4 text-sm">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={t("external.name")}>
            <Input
              value={draft.name}
              maxLength={100}
              onChange={(e) => {
                const name = e.currentTarget.value;
                set({
                  ...draft,
                  name,
                  ...(!item &&
                  draft.code ===
                    draft.name
                      .replace(/[^a-z0-9_-]/gi, "")
                      .toUpperCase()
                      .slice(0, 40)
                    ? {
                        code: name
                          .replace(/[^a-z0-9_-]/gi, "")
                          .toUpperCase()
                          .slice(0, 40),
                      }
                    : {}),
                });
              }}
            />
          </Field>
          <Field label={t("external.code")} hint={t("external.code_hint")}>
            <Input
              dir="ltr"
              value={draft.code}
              maxLength={40}
              onChange={(e) => set({ ...draft, code: e.currentTarget.value.toUpperCase() })}
            />
          </Field>
        </div>
        <Field
          label={t("external.url")}
          hint={t("external.url_hint", { token: TRACKING_TOKEN })}
          error={invalid ? t("external.invalid_url") : undefined}
        >
          <Input
            dir="ltr"
            value={draft.template}
            maxLength={1000}
            onChange={(e) => set({ ...draft, template: e.currentTarget.value })}
          />
        </Field>
        {draft.template && (
          <div className="flex flex-wrap items-end gap-3">
            <Field label={t("external.sample")} className="flex-1">
              <Input dir="ltr" value={sample} onChange={(e) => setSample(e.currentTarget.value)} />
            </Field>
            {link && (
              <a
                href={link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 py-2 font-medium text-primary"
              >
                {t("external.test")} <ExternalLink size={14} />
              </a>
            )}
          </div>
        )}
        <div className="flex flex-wrap items-center gap-5">
          <Field label={t("external.priority")} className="w-28">
            <Input
              type="number"
              min={0}
              max={9999}
              value={draft.priority}
              onChange={(e) => set({ ...draft, priority: Number(e.currentTarget.value) })}
            />
          </Field>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={draft.active}
              onChange={(e) =>
                set({ ...draft, active: e.currentTarget.checked, isDefault: e.currentTarget.checked && draft.isDefault })
              }
            />
            {t("external.active")}
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={draft.isDefault}
              disabled={!draft.active}
              onChange={(e) => set({ ...draft, isDefault: e.currentTarget.checked })}
            />
            {t("external.default")}
          </label>
        </div>
      </div>
    </Dialog>
  );
}

export function ExternalCarriers() {
  const { items, reload, loading } = useCarriers();
  const [editing, edit] = useState<ExternalCarrier | "new" | null>(null);
  const t = useT("delivery_companies");
  const identity = useIdentity();
  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold">{t("external.title")}</h2>
          <p className="text-sm text-muted-foreground">{t("external.hint")}</p>
        </div>
        {canScope(identity, "delivery:create") && (
          <Button onClick={() => edit("new")}>
            <Plus size={16} />
            {t("external.add")}
          </Button>
        )}
      </div>
      <div className="mt-4 divide-y divide-border">
        {items.map((item) => (
          <div className="flex items-center gap-3 py-3 text-sm" key={item.id}>
            <Truck size={18} />
            <div className="min-w-0 flex-1">
              <div className="break-words font-medium">
                {item.name} · {item.code}
              </div>
              <p dir="ltr" className="truncate text-xs text-muted-foreground">
                {item.template || t("external.no_link")}
              </p>
            </div>
            <span className="text-xs">
              {t(!item.active ? "external.off" : item.isDefault ? "external.default" : "external.active")}
            </span>
            {canScope(identity, "delivery:update") && (
              <Button variant="secondary" size="sm" onClick={() => edit(item)}>
                {t("external.edit")}
              </Button>
            )}
          </div>
        ))}
        {!loading && !items.length && <p className="py-5 text-center text-sm text-muted-foreground">{t("external.empty")}</p>}
      </div>
      {canScope(identity, "delivery:dispatch") && (
        <div className="mt-4 flex flex-wrap gap-2">
          <LinkButton href="/delivery/import" variant="secondary">
            {t("external.import")}
          </LinkButton>
          <LinkButton href="/delivery/records" variant="secondary">
            {t("external.records")}
          </LinkButton>
        </div>
      )}
      {editing && (
        <CarrierEditor
          item={editing === "new" ? undefined : editing}
          onClose={() => edit(null)}
          onDone={() => {
            edit(null);
            void reload();
          }}
        />
      )}
    </Card>
  );
}
