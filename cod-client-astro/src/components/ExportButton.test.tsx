// @vitest-environment happy-dom
import { act } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ExportPage } from "@/lib/export";
import { button, clear, press, show, words } from "@/test-utils/screen";
import { until } from "@/test-utils/until";

const saved = vi.hoisted(() => ({ saveFile: vi.fn(), workbook: vi.fn(async (..._: unknown[]) => new Blob(["file"])) }));
const notify = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock("@/lib/export", async (original) => ({ ...(await original<typeof import("@/lib/export")>()), saveFile: saved.saveFile }));
vi.mock("@/lib/xlsx", () => ({ workbook: saved.workbook }));
vi.mock("@/lib/notify", () => ({ notify }));

import { ExportButton, type ExportSource } from "./ExportButton";

let answers: Array<{ from: string | null; give: (page: ExportPage<string>) => Promise<void>; fail: () => Promise<void> }>;
const source = (of: ExportSource<string>["of"] = "orders"): ExportSource<string> => ({
  of,
  read: (from) => new Promise((resolve, reject) => answers.push({ from, give: (page) => act(async () => resolve(page)), fail: () => act(async () => reject(new Error("offline"))) })),
  sheets: (rows) => [{ name: "S", cells: rows.map((row) => [row]) }],
});
const bar = () => document.querySelector('[role="progressbar"]');
const start = async (narrowed = false) => {
  await show(<ExportButton source={source()} narrowed={narrowed} />);
  await press(button("导出订单"));
  await press(button("下载"));
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-22T23:30:00.000Z") });
  answers = [];
});
afterEach(() => {
  clear();
  vi.useRealTimers();
  vi.clearAllMocks();
});

describe("exporting a list", () => {
  it("reads every page, says how far it is, and saves one file named after the store's day", async () => {
    await start();
    expect([words().includes("正在准备文件"), bar()!.getAttribute("aria-valuenow")]).toEqual([true, "0"]);
    expect((await button("下载")).disabled).toBe(true);
    await answers[0]!.give({ rows: ["a", "b"], next: "n", total: 8 });
    expect([words().includes("2 / 8"), bar()!.getAttribute("aria-valuenow")]).toEqual([true, "25"]);
    expect(saved.saveFile).not.toHaveBeenCalled();
    await answers[1]!.give({ rows: ["c"], next: null, total: null });
    await until(() => saved.saveFile.mock.calls.length === 1);
    expect(answers.map(({ from }) => from)).toEqual([null, "n"]);
    expect(saved.workbook.mock.calls).toEqual([[[{ name: "S", cells: [["a"], ["b"], ["c"]] }], { rightToLeft: false }]]);
    expect(saved.saveFile.mock.calls[0]![1]).toBe("orders-2026-12-23.xlsx");
    expect(notify.success).toHaveBeenCalledWith("文件已下载，共 3 行。");
    await until(() => !document.querySelector('[role="dialog"]'));
  });

  it("says what the file will hold: everything, or what the list is narrowed to", async () => {
    await show(<ExportButton source={source()} narrowed={false} />);
    await press(button("导出订单"));
    expect(words()).toContain("此列表中的全部内容");
    expect(words()).toContain("每件已售商品的明细");
    clear();
    await show(<ExportButton source={source("customers")} narrowed />);
    await press(button("导出客户"));
    expect(words()).toContain("当前搜索和筛选");
    expect(words()).not.toContain("已售商品");
    expect(answers).toEqual([]);
  });

  it("cancelled, it stops asking and saves nothing", async () => {
    await start();
    await press(button("取消"));
    await answers[0]!.give({ rows: ["a"], next: "n", total: 2 });
    expect(answers).toHaveLength(1);
    expect([saved.workbook.mock.calls.length, saved.saveFile.mock.calls.length, notify.success.mock.calls.length]).toEqual([0, 0, 0]);
  });

  it("left while the file is being written, it saves nothing either", async () => {
    let write = (_: Blob) => {};
    saved.workbook.mockImplementationOnce(() => new Promise((resolve) => (write = resolve)));
    await start();
    await answers[0]!.give({ rows: ["a"], next: null, total: 1 });
    clear();
    await act(async () => write(new Blob()));
    expect([saved.saveFile.mock.calls.length, notify.success.mock.calls.length]).toEqual([0, 0]);
  });

  it("when a page fails it says so, and can be asked again from the start", async () => {
    await start();
    await answers[0]!.give({ rows: ["a"], next: "n", total: 2 });
    await answers[1]!.fail();
    expect(words()).toContain("无法生成文件");
    expect([bar(), saved.saveFile.mock.calls.length]).toEqual([null, 0]);
    await press(button("下载"));
    expect(words()).not.toContain("无法生成文件");
    expect(answers[2]!.from).toBeNull();
    await answers[2]!.give({ rows: ["a", "b"], next: null, total: 2 });
    await until(() => saved.saveFile.mock.calls.length === 1);
    expect(saved.workbook.mock.calls[0]![0]).toEqual([{ name: "S", cells: [["a"], ["b"]] }]);
  });

  it("a failure after it was closed says nothing", async () => {
    await start();
    await press(button("取消"));
    await answers[0]!.fail();
    expect(notify.error).not.toHaveBeenCalled();
  });

  it("makes no file of nothing, and says so", async () => {
    await start();
    await answers[0]!.give({ rows: [], next: null, total: 0 });
    expect(notify.error).toHaveBeenCalledWith("没有可导出的内容。");
    expect(saved.saveFile).not.toHaveBeenCalled();
    expect(document.querySelector('[role="dialog"]')).toBeNull();
  });

  it("keeps Chinese and left-to-right export despite legacy preferences", async () => {
    await show(<ExportButton source={source()} narrowed={false} />);
    await act(async () => {
      window.localStorage.setItem("locale", "ar");
      window.dispatchEvent(new Event("codflow:locale"));
    });
    await press(button("导出订单"));
    await press(button("下载"));
    await answers[0]!.give({ rows: ["a"], next: null, total: 1 });
    await until(() => saved.saveFile.mock.calls.length === 1);
    expect(saved.workbook.mock.calls[0]![1]).toEqual({ rightToLeft: false });
  });
});
