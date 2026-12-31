import { useEffect, useState } from "react";
import { Globe, RefreshCw } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useT } from "@/i18n/react";
import { Card, Button, Dialog, Input, Badge } from "@/components/ui";
import { notify } from "@/lib/notify";
import { storeSummaryChanged } from "../store-summary";
import { getStoreSummary } from "../api";

type Domain = { host: string; active: boolean; isDefault: boolean; orders: number; lastSeenAt: string | null };
type Action = "add" | "enable" | "disable" | "default" | "check" | "attach";
type Binding = "unconfigured" | "unbound" | "bound" | "conflict" | "error";

async function request<T>(body?: object, binding = false) {
  const init = body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {};
  return (await apiFetch<{ data: T }>("/api/stores/me/domains" + (binding ? "/binding" : ""), init)).data;
}

export function DomainsSettings({ onChanged }: { onChanged: () => Promise<void> }) {
  const t = useT("settings");
  const [rows, setRows] = useState<Domain[]>([]);
  const [states, setStates] = useState<Record<string, Binding>>({});
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(true);
  const [failed, setFailed] = useState(false);
  const [confirm, setConfirm] = useState<{ host: string; action: Action }>();
  async function load() {
    setBusy(true);
    setFailed(false);
    try { setRows(await request<Domain[]>()); }
    catch { setFailed(true); }
    finally { setBusy(false); }
  }
  useEffect(() => { void load(); }, []);
  async function perform(host: string, action: Action) {
    setBusy(true);
    try {
      if (action === "attach" || action === "check") {
        const state = await request<Binding>({ host, attach: action === "attach" }, true);
        setStates(old => ({ ...old, [host]: state }));
      } else {
        setRows(await request<Domain[]>({ host, action }));
        if (action === "add") setInput("");
        if (action === "default" || action === "add") {
          await onChanged();
          storeSummaryChanged(await getStoreSummary());
        }
      }
    } catch {
      notify.error(t("domains.failed"));
      await load();
    } finally {
      setConfirm(undefined);
      setBusy(false);
    }
  }
  const normalized = input.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/$/, "");
  return <Card title={t("domains.manage")} subtitle={t("domains.description")}
    action={<Button variant="ghost" size="sm" aria-label={t("domains.refresh")} disabled={busy} onClick={load}><RefreshCw size={16} /></Button>}>
    <form className="flex flex-wrap items-center gap-2" onSubmit={e => { e.preventDefault(); if (!busy && normalized) void perform(normalized, "add"); }}>
      <div className="min-w-44 flex-1"><Input dir="ltr" spellCheck={false} maxLength={253} value={input} aria-label={t("domains.add")} placeholder={t("domains.placeholder")} onChange={e => setInput(e.currentTarget.value)} /></div>
      <Button type="submit" disabled={!normalized || busy || failed}>{t("domains.add")}</Button>
    </form>
    <p className="mt-3 text-sm text-muted-foreground">{t("domains.guide")}</p>
    {failed ? <p role="alert">{t("domains.failed")}</p> : !rows.length && <p className="mt-6 text-sm">{t(busy ? "domains.loading" : "domains.none")}</p>}
    <div className="mt-5 divide-y divide-border text-sm">
      {rows.map(row => {
        const { host, active, isDefault } = row;
        const button = (action: Action) => <Button size="sm" variant="secondary" disabled={busy}
          onClick={() => ["default", "disable", "attach"].includes(action) ? setConfirm({ host, action }) : void perform(host, action)}>{t(`domains.${action}`)}</Button>;
        return <div key={host} className="space-y-2 py-4">
          <div className="flex flex-wrap items-center gap-2"><Globe size={16} /><bdi className="break-all font-medium">{host}</bdi>
            <Badge tone={active ? "success" : "neutral"}>{t(isDefault ? "domains.primary" : active ? "domains.active" : "domains.off")}</Badge>
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-1 text-muted-foreground">
            <span>{t("domains.orders")} {row.orders}</span>
            <span>{row.lastSeenAt ? t("domains.seen") + " " + new Date(row.lastSeenAt).toLocaleString("zh-CN") : t("domains.empty")}</span>
          </div>
          {states[host] && <p aria-live="polite">{t(`domains.${states[host]}`)}</p>}
          <div className="flex flex-wrap gap-2">
            {button("check")}
            {active && states[host] === "unbound" && button("attach")}
            {!isDefault && active && button("default")}
            {!isDefault && button(active ? "disable" : "enable")}
          </div>
        </div>;
      })}
    </div>
    {confirm && <Dialog title={t(`domains.${confirm.action}`)} preventClose={busy} onClose={() => setConfirm(undefined)}
      footer={<Button disabled={busy} onClick={() => perform(confirm.host, confirm.action)}>{t(`domains.${confirm.action}`)}</Button>}>
      <p className="break-words text-sm">{t(confirm.action === "attach" ? "domains.confirm" : `domains.confirm_${confirm.action}`, { host: confirm.host })}</p>
    </Dialog>}
  </Card>;
}
