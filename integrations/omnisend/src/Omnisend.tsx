import { useEffect, useState } from "react";
import { ApiError, useExtension } from "wocart:dashboard";
import { Alert, Button, Card, LinkButton, notify, PageHeader, Skeleton, useConfirmDialog } from "wocart:dashboard/ui";

const endpoint = "/api/ext/omnisend";
const names = {
  "order.created": "下单及商品明细",
  "order.cancelled": "取消订单",
  "order.paid": "付款",
  "order.refunded": "退款",
  "shipment.handed_off": "发货",
};
const state = { waiting: "等待同步", sending: "同步中", failed: "同步失败", sent: "已同步" };
const catalogState = { running: "处理中", done: "已完成", failed: "同步失败" };
interface Status {
  configured: boolean;
  enabled: boolean;
  automatic: boolean;
  domain: string | null;
  catalog: { state: keyof typeof catalogState; sent: number; error: string; at: string } | null;
  waiting: number;
  sent: number;
  failed: number;
  cursor: string | null;
  logs: {
    id: string;
    type: keyof typeof names;
    state: keyof typeof state;
    error: string;
    number: string | null;
    at: string;
    total: number;
    sent: number;
  }[];
}

const when = (at: string) => new Date(at).toLocaleString("zh-CN", { hour12: false });

export default function Omnisend() {
  const { api, can } = useExtension();
  const confirm = useConfirmDialog();
  const [info, setInfo] = useState<Status>();
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failedOnly, setFailedOnly] = useState(false);
  const [pages, setPages] = useState<string[]>([]);
  const [version, setVersion] = useState(0);
  const refresh = () => {
    setPages([]);
    setVersion((value) => value + 1);
  };

  useEffect(() => {
    let active = true;
    setError(false);
    const query = new URLSearchParams({ cursor: pages.at(-1) || "", failed: failedOnly ? "1" : "0" });
    api<Status>(endpoint + "/status?" + query)
      .then((data) => {
        if (active) setInfo(data);
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
    };
  }, [api, failedOnly, pages, version]);

  async function send(path: string, success: string) {
    if (
      path !== "/check" &&
      !(await confirm({
        title: path === "/products" ? "重新同步商品目录？" : "重新推送这笔任务？",
        description:
          path === "/products"
            ? "将更新品牌中的商品资料，链接使用店铺默认域名。"
            : "只推送未成功的事件。目标品牌中已启用的自动化可能会发送邮件。",
        confirmLabel: "确认",
        cancelLabel: "取消",
      }))
    )
      return;
    setBusy(true);
    try {
      await api(endpoint + path, { method: "POST" });
      notify.success(success);
      refresh();
    } catch (e) {
      notify.error(
        e instanceof ApiError && e.code && ["CHECK_FAILED", "NOT_CONFIGURED", "BUSY", "NOT_FAILED"].includes(e.code)
          ? e.message
          : "操作未完成，请检查连接和应用权限",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-[1144px] space-y-5 px-4 pt-5 pb-10 text-sm sm:px-8 sm:pt-8">
      <PageHeader
        title="Omnisend"
        subtitle="所有店铺域名连接同一个品牌，联系人按下单域名添加标签。"
        actions={
          <LinkButton href="/apps/extensions/omnisend" variant="secondary">
            密钥与同步设置
          </LinkButton>
        }
      />
      {error ? (
        <Alert tone="critical" role="alert">
          无法读取同步记录。
          <Button variant="ghost" size="sm" onClick={refresh}>
            重试
          </Button>
        </Alert>
      ) : !info ? (
        <Skeleton className="h-32 w-full" />
      ) : (
        <>
          <Card title="订单与联系人" subtitle="只有在结账时同意接收营销邮件的顾客才会提交订阅请求。">
            <div className="flex flex-wrap items-center gap-3">
              <span>{info.configured ? "已保存密钥" : "尚未设置密钥"}</span>
              <span>{info.enabled ? "订单同步已启用" : "订单同步已关闭"}</span>
              <Button
                variant="secondary"
                size="sm"
                disabled={!info.configured || busy}
                onClick={() => void send("/check", "连接成功，已验证商品读取权限。")}
              >
                测试连接
              </Button>
            </div>
            <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-border pt-4">
              {(
                [
                  ["waiting", "进行中"],
                  ["sent", "已同步"],
                  ["failed", "需重试"],
                ] as const
              ).map(([key, title]) => (
                <div key={key}>
                  <dt className="text-muted-foreground">{title}</dt>
                  <dd className="mt-1 text-2xl font-semibold tabular-nums">{info[key]}</dd>
                </div>
              ))}
            </dl>
          </Card>
          <Card title="商品目录" subtitle={info.automatic ? "每 6 小时自动更新" : "自动同步已关闭"}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0 space-y-1">
                <p className="break-words">默认域名 · {info.domain || "未设置"}</p>
                <p className="text-muted-foreground">
                  {info.catalog
                    ? catalogState[info.catalog.state] +
                      " · 已同步 " +
                      info.catalog.sent +
                      " 个商品 · " +
                      when(info.catalog.at)
                    : "暂无同步记录"}
                </p>
                {info.catalog?.error && (
                  <p role="status" className="text-destructive">
                    {info.catalog.error}
                  </p>
                )}
              </div>
              {can("products:read") && (
                <Button
                  variant="secondary"
                  disabled={!info.configured || !info.domain || busy}
                  onClick={() => void send("/products", "商品同步已排队，预计 5 分钟内开始。")}
                >
                  重新同步商品
                </Button>
              )}
            </div>
          </Card>
          <Card title="订单同步记录">
            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={failedOnly}
                  onChange={(e) => {
                    setFailedOnly(e.currentTarget.checked);
                    setPages([]);
                  }}
                />
                只看失败
              </label>
              <Button size="sm" variant="ghost" onClick={refresh}>
                刷新
              </Button>
            </div>
            {info.logs.length === 0 && (
              <p className="py-6 text-muted-foreground">{failedOnly ? "没有需要重试的任务" : "暂无同步记录"}</p>
            )}
            <ul className="mt-3 divide-y divide-border">
              {info.logs.map((log) => (
                <li key={log.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div className="min-w-0">
                    <p className="break-words">
                      {names[log.type]} {log.number && " · " + log.number}
                    </p>
                    <p className="text-muted-foreground">
                      {when(log.at)} · {state[log.state]} · {log.sent}/{log.total}
                    </p>
                    {log.error && <p className="text-destructive">{log.error}</p>}
                  </div>
                  {log.state === "failed" && can("orders:read") && (
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={busy || !info.enabled || !info.configured}
                      onClick={() => void send("/retry/" + encodeURIComponent(log.id), "已加入重试队列。")}
                    >
                      重新推送
                    </Button>
                  )}
                </li>
              ))}
            </ul>
            {(pages.length > 0 || info.cursor) && (
              <div className="mt-4 flex gap-3">
                <Button size="sm" variant="secondary" disabled={!pages.length} onClick={() => setPages(pages.slice(0, -1))}>
                  上一页
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={!info.cursor}
                  onClick={() => info.cursor && setPages([...pages, info.cursor])}
                >
                  下一页
                </Button>
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
