import type { ExtensionContext } from "@wocart/extension";

export class SyncError extends Error {
  constructor(
    message: string,
    readonly retryMs = 0,
  ) {
    super(message);
  }
}

function key(ctx: ExtensionContext) {
  try {
    const value = ctx.secret?.("API_KEY").trim();
    if (value) return value;
  } catch {}
  return null;
}

export const configured = (ctx: ExtensionContext) => Boolean(key(ctx));

export async function request(ctx: ExtensionContext, path: string, method = "GET", body?: unknown, allowMissing = false) {
  const secret = key(ctx);
  if (!secret) throw new SyncError("请先在应用设置中保存 API Key");
  let response: Response;
  try {
    response = await ctx.fetch!("https://api.omnisend.com/api/" + path, {
      method,
      redirect: "manual",
      signal: AbortSignal.timeout(6000),
      headers: {
        Authorization: "Omnisend-API-Key " + secret,
        "Omnisend-Version": "2026-03-15",
        Accept: "application/json",
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
  } catch {
    throw new SyncError("连接中断，结果未知，请先在 Omnisend 核对再重试");
  }
  await response.body?.cancel().catch(() => {});
  if (response.ok) return true;
  const code = response.status;
  if (allowMissing && code === 404) return false;
  if (code === 429) {
    const delay = Number(response.headers.get("retry-after"));
    throw new SyncError("请求过于频繁，等待重试", Number.isFinite(delay) && delay > 0 ? delay * 1000 : 60_000);
  }
  if (code === 401 || code === 403) throw new SyncError("验证失败，请检查 API Key 及权限");
  if (code === 408 || code >= 500) throw new SyncError("HTTP " + code + "，请先在 Omnisend 核对再重试");
  throw new SyncError("Omnisend 拒绝请求（HTTP " + code + "）");
}

export const problem = (error: unknown) => (error instanceof SyncError ? error.message : "同步未完成，请稍后重试");
