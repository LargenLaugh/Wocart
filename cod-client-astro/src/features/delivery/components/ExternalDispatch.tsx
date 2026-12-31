import { useState } from "react";
import { canScope, useIdentity } from "@/features/auth/components/RequireAuth";
import { Button, Dialog, Field, Input, LinkButton, Select } from "@/components/ui";
import { useT } from "@/i18n/react";
import { notify } from "@/lib/notify";
import { dispatch, report, type ExternalRow, type ExternalStatus } from "../external-api";
import { CarrierEditor, CarrierSelect, useCarriers } from "./ExternalCarriers";

interface Props {
  numbers: string[];
  previous?: ExternalRow["previous"];
  onClose: () => void;
  onDone: () => void | Promise<void>;
  onAdvanced?: () => void;
}

export function ExternalDispatch({ numbers, previous, onClose, onDone, onAdvanced }: Props) {
  const t = useT("delivery_companies");
  const identity = useIdentity();
  const { items, reload, loading } = useCarriers();
  const [adding, setAdding] = useState(false);
  const [selected, setSelected] = useState<string>();
  const [values, setValues] = useState<Record<string, string>>(() => (previous ? { [numbers[0]]: previous.trackingNumber } : {}));
  const [when, setWhen] = useState("");
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState<string[]>([]);
  const companyId = selected ?? items.find((i) => i.active && (previous ? i.id === previous.companyId : i.isDefault))?.id ?? "";
  const pending = numbers.filter((n) => !done.includes(n));
  const entries = pending.map((orderNumber) => ({
    orderNumber,
    trackingNumber: values[orderNumber]?.trim() ?? "",
    companyId,
    previous,
  }));
  const valid =
    companyId &&
    entries.every((row) => row.trackingNumber && !/\s/.test(row.trackingNumber)) &&
    new Set(entries.map((row) => row.trackingNumber.toUpperCase())).size === entries.length;
  async function submit() {
    setBusy(true);
    let failed = false;
    try {
      const dispatchedAt = when ? new Date(when).toISOString() : undefined;
      for (let start = 0; start < entries.length; start += 10) {
        const batch = entries.slice(start, start + 10).map((row) => ({ ...row, dispatchedAt }));
        const codes = await dispatch(batch, false);
        codes.forEach((code, i) => {
          const key = batch[i].orderNumber;
          if (code === "ok") setDone((old) => [...old, key]);
          else {
            failed = true;
            setErrors((old) => ({ ...old, [key]: t(`external.result.${code}`) }));
          }
        });
      }
      if (!failed) {
        notify.success(t("external.saved"));
        onClose();
        await onDone();
      }
    } catch {
      notify.error(t("external.failed"));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Dialog
      title={t(previous ? "external.correct" : "external.ship")}
      preventClose={busy}
      onClose={() => {
        onClose();
        if (done.length) void onDone();
      }}
      footer={
        <Button disabled={busy || !valid} onClick={submit}>
          {t(previous ? "external.save" : "external.confirm")}
        </Button>
      }
    >
      <fieldset disabled={busy} className="space-y-4 text-sm">
        <p className="text-muted-foreground">{t("external.hint")}</p>
        <CarrierSelect items={items} value={companyId} onChange={setSelected} />
        {canScope(identity, "delivery:create") && (
          <Button variant="secondary" size="sm" onClick={() => setAdding(true)}>
            {t("external.add")}
          </Button>
        )}
        {!loading && !items.some((item) => item.active) && <p>{t("external.empty")}</p>}
        {numbers.map((number) => (
          <Field
            key={number}
            label={`${number} · ${t("external.tracking")}`}
            error={done.includes(number) ? undefined : errors[number]}
          >
            {done.includes(number) ? (
              <span>{t("external.result.done")}</span>
            ) : (
              <Input
                dir="ltr"
                maxLength={100}
                value={values[number] ?? ""}
                onChange={(e) => {
                  setValues({ ...values, [number]: e.currentTarget.value });
                  setErrors({ ...errors, [number]: "" });
                }}
              />
            )}
          </Field>
        ))}
        {entries.length > 1 && entries.every((row) => row.trackingNumber) && !valid && companyId && (
          <p role="alert">{t("external.result.repeat_number")}</p>
        )}
        {!previous && (
          <Field label={t("external.time")} hint={t("external.time_hint")}>
            <Input type="datetime-local" value={when} onChange={(e) => setWhen(e.currentTarget.value)} />
          </Field>
        )}
        <div className="flex flex-wrap gap-2">
          {!previous && (
            <LinkButton href="/delivery/import" size="sm" variant="secondary">
              {t("external.import")}
            </LinkButton>
          )}
          {onAdvanced && !done.length && (
            <Button variant="ghost" size="sm" onClick={onAdvanced}>
              {t("external.advanced")}
            </Button>
          )}
        </div>
      </fieldset>
      {adding && (
        <CarrierEditor
          onClose={() => setAdding(false)}
          onDone={async (id) => {
            setAdding(false);
            await reload();
            setSelected(id);
          }}
        />
      )}
    </Dialog>
  );
}

export function ReportExternal({
  numbers,
  returnOnly,
  onDone,
}: {
  numbers: string[];
  returnOnly: boolean;
  onDone: () => void | Promise<void>;
}) {
  const t = useT("delivery_companies");
  const [status, setStatus] = useState<ExternalStatus | "">("");
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  async function apply() {
    if (!status) return;
    setBusy(true);
    const failed: string[] = [];
    try {
      for (let i = 0; i < numbers.length; i += 5) {
        const batch = numbers.slice(i, i + 5);
        const codes = await report(batch, status);
        codes.forEach((code, j) => {
          if (code !== "ok") failed.push(batch[j]);
        });
      }
      if (failed.length) notify.error(t("external.partial", { orders: failed.join(", ") }));
      else notify.success(t("external.saved"));
    } catch {
      notify.error(t("external.failed"));
    } finally {
      setConfirm(false);
      setBusy(false);
      setStatus("");
      await onDone();
    }
  }
  const chosen = returnOnly && status !== "returned" ? "" : status;
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="min-w-0 flex-1">
        <Select
          aria-label={t("external.status")}
          value={chosen}
          disabled={!numbers.length}
          onChange={(e) => setStatus(e.currentTarget.value as ExternalStatus)}
        >
          <option value="">{t("external.status")}</option>
          {!returnOnly && <option value="delivered">{t("external.state.delivered")}</option>}
          {!returnOnly && <option value="refused">{t("external.state.refused")}</option>}
          <option value="returned">{t("external.state.returned")}</option>
        </Select>
      </div>
      <Button disabled={!numbers.length || !chosen || busy} onClick={() => setConfirm(true)}>
        {t("external.apply")}
      </Button>
      {confirm && status && (
        <Dialog
          title={t(`external.state.${status}`)}
          preventClose={busy}
          onClose={() => setConfirm(false)}
          footer={
            <Button disabled={busy} onClick={apply}>
              {t("external.apply")}
            </Button>
          }
        >
          <p className="text-sm">{t(`external.confirm_${status}`)}</p>
          <p className="mt-3 break-words text-sm" dir="ltr">
            {numbers.join(", ")}
          </p>
        </Dialog>
      )}
    </div>
  );
}
