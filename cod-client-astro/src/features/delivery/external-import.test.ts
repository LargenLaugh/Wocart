import { describe, it, expect } from "vitest";
import { importLines, exportCsv, readImport } from "./external-import";
import { trackingLink } from "../../../../cod-shared/shipments/external";

const carrier = { id: "a", name: "Magyar Posta", code: "MPL", active: true, priority: 1, isDefault: true, template: "" };
const head = ["order_number", "carrier", "tracking_number"];
describe("external shipment files", () => {
  it("keeps text CSV tracking numbers including leading zeros and resolves by code or name", async () => {
    const file = {
      size: 128,
      name: "shipments.csv",
      text: async () => "\uFEFF订单号,物流商,运单号\r\nORD-1,mpl,0000123\r\nORD-2,Magyar Posta,000999",
    };
    const lines = importLines(await readImport(file as File), [carrier], "");
    expect(lines.map((l) => [l.code, l.data.trackingNumber])).toEqual([
      ["unchecked", "0000123"],
      ["unchecked", "000999"],
    ]);
  });
  it("handles a fixed carrier and marks every duplicate before batching", () => {
    const lines = importLines(
      [
        ["order_number", "tracking_number"],
        ["A", "X"],
        ["B", "Y"],
        ["C", "x"],
        ["b", "Z"],
      ],
      [carrier],
      "a",
    );
    expect(lines.map((l) => l.code)).toEqual(["repeat_number", "repeat_order", "repeat_number", "repeat_order"]);
  });
  it("rejects ambiguous columns and unsafe numbers", () => {
    expect(() => importLines([head.concat("order"), ["a"]], [carrier], "")).toThrow();
    const lines = importLines([head, ["a", "unknown", "X"], ["b", "MPL", "1.2356E+18"], ["c", "MPL", ""]], [carrier], "");
    expect(lines.map((l) => l.code)).toEqual(["unavailable", "bad_row", "bad_row"]);
  });
  it("quotes formula-like values when exporting failures", async () => {
    const blob = exportCsv([["=1+2", "x,y"]]);
    expect(await blob.text()).toContain(`"'=1+2","x,y"`);
  });
  it("isolates the tracking number from the host and URL parameters", () => {
    expect(trackingLink("https://carrier.example/?id={tracking_number}", "A+&?#")).toBe("https://carrier.example/?id=A%2B%26%3F%23");
    expect(trackingLink("https://{tracking_number}.example/", "x")).toBeNull();
    expect(trackingLink("https://user@carrier.example/", "x")).toBeNull();
    expect(trackingLink("javascript:alert(1)", "x")).toBeNull();
  });
});
