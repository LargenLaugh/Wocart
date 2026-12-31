import { useEffect, useState } from "react";
import { canScope, RequireAuth, useIdentity } from "@/features/auth/components/RequireAuth";
import { DashboardPage } from "@/components/layout/page";
import { Button, Card, Input, LinkButton, PageHeader } from "@/components/ui";
import { useLocale, useT } from "@/i18n/react";
import { notify } from "@/lib/notify";
import { saveFile } from "@/lib/export";
import { dispatch, records, type DispatchRecord } from "../external-api";
import { exportCsv, importLines, readImport, type ImportLine } from "../external-import";
import { ExternalDispatch, ReportExternal } from "./ExternalDispatch";
import { CarrierSelect, useCarriers } from "./ExternalCarriers";

const columns = ["order_number", "carrier", "tracking_number"];

function ImportPanel() {
  const { items, loading } = useCarriers();
  const t = useT("delivery_companies");
  const [file, setFile] = useState<File>();
  const [forced, setForced] = useState("");
  const [lines, setLines] = useState<ImportLine[]>([]);
  const [busy, setBusy] = useState(false);
  const [page, setPage] = useState(0);
  const ready = lines.filter((l) => l.code === "ok");
  const failures = lines.filter((l) => !["ok", "done", "unchecked"].includes(l.code));
  const done = lines.filter((l) => l.code === "done");
  async function run(preview: boolean) {
    if (!file) return;
    setBusy(true);
    setPage(0);
    let next: ImportLine[] = [];
    try {
      next = preview ? importLines(await readImport(file), items, forced) : lines.map((line) => ({ ...line }));
      const pending = next.filter((l) => l.code === (preview ? "unchecked" : "ok"));
      setLines(next.slice());
      for (let i = 0; i < pending.length; i += 10) {
        const group = pending.slice(i, i + 10);
        const codes = await dispatch(
          group.map((line) => line.data),
          preview,
        );
        group.forEach((line, j) => {
          line.code = codes[j] === "ok" && !preview ? "done" : codes[j];
        });
        setLines(next.slice());
      }
    } catch {
      for (const line of next) if (line.code === "unchecked" || line.code === "ok") line.code = "failed";
      setLines(next.slice());
      notify.error(t(next.length ? "external.failed" : "external.bad_file"));
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Card>
        <fieldset disabled={busy || loading} className="space-y-4 text-sm">
          <p className="text-muted-foreground">{t("external.file_hint")}</p>
          <div className="flex flex-wrap gap-3">
            <LinkButton variant="secondary" href="/shipments.xlsx" download>
              {t("external.xlsx")}
            </LinkButton>
            <Button variant="secondary" onClick={() => saveFile(exportCsv([columns]), "shipments.csv")}>
              {t("external.template")}
            </Button>
            <Input
              type="file"
              accept=".xlsx,.csv"
              className="min-w-0 flex-1"
              aria-label={t("external.file")}
              onChange={(e) => {
                setFile(e.target.files?.[0]);
                setLines([]);
              }}
            />
          </div>
          <CarrierSelect
            items={items}
            optional
            value={forced}
            onChange={(id) => {
              setForced(id);
              setLines([]);
            }}
          />
          <Button disabled={!file || busy} onClick={() => run(true)}>
            {t("external.preview")}
          </Button>
        </fieldset>
      </Card>
      {lines.length > 0 && (
        <Card>
          <div aria-live="polite" className="flex flex-wrap items-center gap-3 text-sm">
            <span>
              {t("external.result.ok")} · {ready.length}
            </span>
            <span>
              {t("external.result.done")} · {done.length}
            </span>
            <span>
              {t("external.errors")} · {failures.length}
            </span>
            <Button disabled={busy || !ready.length} onClick={() => run(false)}>
              {t("external.confirm")}
            </Button>
            {failures.length > 0 && (
              <Button
                variant="secondary"
                disabled={busy}
                onClick={() =>
                  saveFile(
                    exportCsv([
                      [...columns, "error"],
                      ...failures.map((l) => [l.data.orderNumber, l.name, l.data.trackingNumber, t(`external.result.${l.code}`)]),
                    ]),
                    "shipment-errors.csv",
                  )
                }
              >
                {t("external.download")}
              </Button>
            )}
          </div>
          <div className="mt-4 divide-y divide-border">
            {lines.slice(page, page + 50).map((line, i) => (
              <div key={i} className="grid gap-2 break-words py-3 text-sm sm:grid-cols-4">
                <bdi>{line.data.orderNumber}</bdi>
                <bdi>{line.name}</bdi>
                <bdi>{line.data.trackingNumber}</bdi>
                <span className={["ok", "done", "unchecked"].includes(line.code) ? "text-muted-foreground" : "text-destructive"}>
                  {t(`external.result.${line.code}`)}
                </span>
              </div>
            ))}
          </div>
          <Pager offset={page} setOffset={setPage} more={lines.length > page + 50} />
        </Card>
      )}
    </>
  );
}

function Pager({ offset, more, setOffset }: { offset: number; more: boolean; setOffset: (n: number) => void }) {
  const t = useT("delivery_companies");
  if (!offset && !more) return null;
  return (
    <div className="mt-4 flex justify-between gap-3">
      <Button variant="secondary" disabled={!offset} onClick={() => setOffset(offset - 50)}>
        {t("external.back")}
      </Button>
      <Button variant="secondary" disabled={!more} onClick={() => setOffset(offset + 50)}>
        {t("external.next")}
      </Button>
    </div>
  );
}

function RecordPanel() {
  const t = useT("delivery_companies");
  const locale = useLocale();
  const [rows, setRows] = useState<DispatchRecord[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [edit, setEdit] = useState<DispatchRecord>();
  const [search, setSearch] = useState("");
  const [offset, setOffset] = useState(0);
  const [version, reload] = useState(0);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    setLoading(true);
    setSelected([]);
    setRows([]);
    const timer = setTimeout(() => {
      records(search.trim(), offset)
        .then((data) => {
          if (active) setRows(data);
        })
        .catch(() => {
          if (active) notify.error(t("external.failed"));
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 200);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [version, search, offset]);
  const pending = rows.filter((row) => ["shipped", "refused"].includes(row.state)).map((row) => row.orderNumber);
  return (
    <Card>
      <div className="grid items-center gap-3 md:grid-cols-2">
        <Input
          type="search"
          maxLength={100}
          placeholder={t("external.search")}
          aria-label={t("external.search")}
          value={search}
          onChange={(e) => {
            setOffset(0);
            setSearch(e.currentTarget.value);
          }}
        />
        <ReportExternal
          numbers={selected}
          returnOnly={rows.some((r) => selected.includes(r.orderNumber) && r.state === "refused")}
          onDone={() => reload((v) => v + 1)}
        />
      </div>
      {!!pending.length && (
        <label className="mt-5 flex items-center gap-3 text-sm">
          <input
            type="checkbox"
            checked={pending.length === selected.length}
            onChange={(e) => setSelected(e.currentTarget.checked ? pending : [])}
          />
          {t("external.select")} · {selected.length}
        </label>
      )}
      {!loading && !rows.length && <p className="py-10 text-center text-sm text-muted-foreground">{t("external.none")}</p>}
      <div className="mt-3 divide-y divide-border">
        {rows.map((row) => (
          <div key={row.id} className="flex flex-wrap items-center gap-3 py-3 text-sm">
            <input
              type="checkbox"
              aria-label={row.orderNumber}
              disabled={!pending.includes(row.orderNumber)}
              checked={selected.includes(row.orderNumber)}
              onChange={(e) =>
                setSelected(e.currentTarget.checked ? [...selected, row.orderNumber] : selected.filter((n) => n !== row.orderNumber))
              }
            />
            <div className="min-w-0 flex-1 basis-40">
              <a className="font-medium text-primary" href={`/orders/${encodeURIComponent(row.orderId)}`}>
                {row.orderNumber}
              </a>
              <div className="text-xs text-muted-foreground">{new Date(row.createdAt).toLocaleString(locale)}</div>
            </div>
            <bdi className="min-w-0 flex-1 basis-40 break-words">
              {row.carrier} · {row.trackingNumber}
            </bdi>
            <span>{t(`external.state.${row.state}`)}</span>
            {pending.includes(row.orderNumber) && (
              <Button size="sm" variant="secondary" onClick={() => setEdit(row)}>
                {t("external.correct")}
              </Button>
            )}
          </div>
        ))}
      </div>
      <Pager offset={offset} setOffset={setOffset} more={rows.length === 50} />
      {edit && (
        <ExternalDispatch
          numbers={[edit.orderNumber]}
          previous={{ shipmentId: edit.id, companyId: edit.companyId, trackingNumber: edit.trackingNumber }}
          onClose={() => setEdit(undefined)}
          onDone={() => reload((v) => v + 1)}
        />
      )}
    </Card>
  );
}

function Gated({ panel }: { panel: "import" | "records" }) {
  const identity = useIdentity();
  const t = useT("delivery_companies");
  const auth = useT("auth");
  return (
    <DashboardPage>
      <PageHeader title={t(`external.${panel}`)} />
      {canScope(identity, "delivery:dispatch") ? panel === "import" ? <ImportPanel /> : <RecordPanel /> : <p>{auth("no_access")}</p>}
    </DashboardPage>
  );
}

export default function ExternalPage({ panel }: { panel: "import" | "records" }) {
  return (
    <RequireAuth>
      <Gated panel={panel} />
    </RequireAuth>
  );
}
