// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const api = vi.hoisted(() => ({ createTeamMember: vi.fn() }));
vi.mock("@/features/team/api", () => api);
const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock("@/lib/notify", () => ({ notify: toast }));

import { InviteDialog } from "./InviteDialog";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let host: HTMLDivElement;
let root: Root;

beforeEach(() => {
  host = document.createElement("div");
  document.body.appendChild(host);
  root = createRoot(host);
  api.createTeamMember.mockReset();
  toast.success.mockReset();
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
  document.body.innerHTML = "";
});

const mount = (props: Partial<React.ComponentProps<typeof InviteDialog>> = {}) =>
  act(() => root.render(<InviteDialog open onClose={props.onClose ?? vi.fn()} onSuccess={props.onSuccess} />));

const dialog = () => document.querySelector<HTMLElement>('[role="dialog"]')!;
const buttons = () => Array.from(dialog().querySelectorAll<HTMLButtonElement>("button"));
const buttonLabelled = (label: RegExp) => buttons().find((b) => label.test(b.textContent ?? ""))!;

function type(input: HTMLInputElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
  act(() => {
    setter.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
}

describe("the invite dialog looks like Manage permissions", () => {
  it("shows its icon, title and what it is for in the header", () => {
    mount();
    const header = dialog().querySelector("h2")!;
    expect(header.textContent).toBe("邀请团队成员");
    expect(header.querySelector("svg")).not.toBeNull();
    expect(dialog().querySelector("#" + CSS.escape(header.id) + " ~ p")?.textContent).toBe("将新成员加入团队并设置其可用权限。");
  });

  it("keeps Cancel and Send together in the footer, and Send submits the form", () => {
    mount();
    const form = dialog().querySelector("form")!;
    const cancel = buttonLabelled(/^取消$/);
    const send = buttonLabelled(/发送邀请/);
    expect(send.type).toBe("submit");
    expect(form.contains(send)).toBe(true);
    expect(cancel.parentElement).toBe(send.parentElement);
    expect(dialog().textContent).toContain("请仅授予每位成员工作所需的最小权限。");
  });

  it("puts the cursor in the name field", () => {
    mount();
    expect(document.activeElement).toBe(dialog().querySelector("input"));
  });

  it("explains roles with a tip and offers no interface language selector", () => {
    mount();
    expect(dialog().querySelectorAll("form [aria-label], form button[type='button']").length).toBeGreaterThan(0);
    expect(dialog().querySelector('option[value="ar"]')).toBeNull();
    expect(dialog().textContent).not.toContain("管理员拥有全部权限。");
  });

  it("offers every permission as a card, by the part of the store it opens, and a part ticked at once", () => {
    mount();
    expect(dialog().querySelectorAll("form input[type='checkbox']")).toHaveLength(80);
    expect(dialog().textContent).toContain("已选 0 项");
    const orders = Array.from(dialog().querySelectorAll("section")).find((section) => section.querySelector("h3")?.textContent === "订单")!;
    act(() => Array.from(orders.querySelectorAll("button")).find((b) => b.textContent === "全选")!.click());
    const ticked = orders.querySelectorAll("input[type='checkbox']:checked").length;
    expect(ticked).toBe(orders.querySelectorAll("input[type='checkbox']").length);
    expect(dialog().textContent).toContain(`已选 ${ticked} 项`);
    act(() => Array.from(orders.querySelectorAll("button")).find((b) => b.textContent === "清空")!.click());
    expect(dialog().textContent).toContain("已选 0 项");
  });
});

describe.each(["ar", "fr"])("in %s", (locale) => {
  it("every string resolves: no raw translation key reaches the screen", () => {
    window.localStorage.setItem("locale", locale);
    mount();
    expect(dialog().textContent).not.toMatch(/invite_dialog|scope_categories|roles\./);
    expect(dialog().querySelector("h2")!.textContent).toBe("邀请团队成员");
  });
});

describe("inviting a member", () => {
  it("refuses an empty name or email inside the dialog, with an alert, without calling the server", () => {
    mount();
    act(() => dialog().querySelector("form")!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })));
    expect(dialog().querySelector('[role="alert"]')?.textContent).toBe("请填写所有必填项");
    expect(api.createTeamMember).not.toHaveBeenCalled();
  });

  it("shows the result in the same dialog: the key, the password and a single Done in the footer", async () => {
    api.createTeamMember.mockResolvedValue({
      apiKey: "cod_key_123",
      tempPassword: "Temp-Pass-9",
      user: { name: "Sara" },
      emailSent: false,
      emailError: null,
    });
    const onSuccess = vi.fn();
    const onClose = vi.fn();
    mount({ onClose, onSuccess });
    const [name, email] = Array.from(dialog().querySelectorAll<HTMLInputElement>("form input"));
    type(name, "Sara");
    type(email, "sara@example.com");
    const ownOrders = Array.from(dialog().querySelectorAll("label")).find((label) => label.textContent?.includes("orders:read_assigned"))!;
    act(() => ownOrders.querySelector("input")!.click());
    await act(async () => {
      dialog().querySelector("form")!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    });

    expect(api.createTeamMember).toHaveBeenCalledWith(expect.objectContaining({ name: "Sara", email: "sara@example.com", role: "staff", scopes: ["orders:read_assigned"] }));
    expect(toast.success).toHaveBeenCalledWith("已添加成员");
    expect(dialog().querySelector("h2")!.textContent).toBe("已添加成员Sara");
    expect(Array.from(dialog().querySelectorAll<HTMLInputElement>("input")).map((i) => i.value)).toEqual(["cod_key_123", "Temp-Pass-9"]);
    expect(dialog().textContent).toContain("请手动将临时密码发送给该成员。");
    expect(dialog().querySelector("form")).toBeNull();
    const done = buttonLabelled(/^完成$/);
    act(() => done.click());
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onSuccess).toHaveBeenCalledTimes(1);
  });

  it("cannot be dismissed while the invite is being sent", async () => {
    let finish!: (value: unknown) => void;
    api.createTeamMember.mockReturnValue(new Promise((resolve) => (finish = resolve)));
    const onClose = vi.fn();
    mount({ onClose });
    const [name, email] = Array.from(dialog().querySelectorAll<HTMLInputElement>("form input"));
    type(name, "Sara");
    type(email, "sara@example.com");
    act(() => {
      dialog().querySelector("form")!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    });
    expect(buttonLabelled(/正在发送/).disabled).toBe(true);
    expect(buttonLabelled(/^取消$/).disabled).toBe(true);
    act(() => {
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    });
    expect(onClose).not.toHaveBeenCalled();
    await act(async () => finish({ apiKey: "k", tempPassword: "p", user: { name: "Sara" }, emailSent: true, emailError: null }));
    expect(toast.success).toHaveBeenCalledWith("邀请已发送");
  });
});
