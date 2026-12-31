import type { ExternalCarrier, ExternalRow, ExternalResult } from "./external-api";

export type ImportCode = ExternalResult | "bad_row" | "repeat_order" | "repeat_number" | "unchecked" | "failed" | "done";
export interface ImportLine {
  data: ExternalRow;
  name: string;
  code: ImportCode;
}

const aliases = {
  order: ["order", "ordernumber", "orderid", "订单号", "رقمالطلب", "commande", "n°commande"],
  carrier: ["carrier", "carriercode", "物流商", "物流商代码", "快递公司", "شركةالشحن", "transporteur"],
  tracking: ["tracking", "trackingnumber", "waybill", "运单号", "物流单号", "快递单号", "رقمالتتبع", "numérodesuivi"],
};

export async function readImport(file: File): Promise<string[][]> {
  if (!file.size || file.size > 5 * 1024 * 1024) throw new Error("size");
  if (/\.xlsx$/i.test(file.name)) {
    const { readSheet } = await import("read-excel-file/browser");
    const rows = await readSheet(await file.arrayBuffer(), 1, { detailed: true, worker: false });
    return rows.map((row) =>
      row.map((cell) => {
        if (cell?.formula || cell?.value instanceof Date || typeof cell?.value === "boolean") return "";
        if (typeof cell?.value === "number") {
          if (!Number.isSafeInteger(cell.value) || cell.value < 0 || cell.value >= 1e15) return "";
          return String(cell.value).padStart(/^0{1,100}$/.test(cell.format ?? "") ? cell.format!.length : 0, "0");
        }
        return String(cell?.value ?? "");
      }),
    );
  }
  if (!/\.csv$/i.test(file.name)) throw new Error("format");
  const { default: csv } = await import("papaparse");
  const parsed = csv.parse<string[]>(await file.text(), { skipEmptyLines: "greedy", delimitersToGuess: [",", ";", "\t"] });
  if (parsed.errors.length) throw new Error("csv");
  return parsed.data;
}

export function importLines(matrix: string[][], carriers: ExternalCarrier[], forcedId: string): ImportLine[] {
  const [header, ...rows] = matrix.filter((row) => row.some((v) => v?.trim()));
  if (!header || !rows.length || rows.length > 2000) throw new Error("rows");
  const keys = header.map((v) => (v ?? "").toLowerCase().replace(/[\s_\-\u064b-\u065f]/g, ""));
  function column(field: keyof typeof aliases, optional = false) {
    const positions = keys.flatMap((v, i) => (aliases[field].includes(v) ? [i] : []));
    if (positions.length > 1 || (!positions.length && !optional)) throw new Error("header");
    return positions[0] ?? -1;
  }
  const order = column("order");
  const tracking = column("tracking");
  const carrier = column("carrier", Boolean(forcedId));
  const result: ImportLine[] = rows.map((row) => {
    const key = row[carrier]?.trim().toUpperCase() ?? "";
    const matches = carriers.filter((c) =>
      forcedId ? c.id === forcedId : key && (c.code.toUpperCase() === key || c.name.toUpperCase() === key),
    );
    const match = matches.length === 1 ? matches[0] : undefined;
    const number = row[tracking]?.trim() ?? "";
    const orderNumber = row[order]?.trim().toUpperCase() ?? "";
    const bad =
      !number ||
      !orderNumber ||
      orderNumber.length > 64 ||
      number.length > 100 ||
      /[\s\p{Cc}]/u.test(number) ||
      /^(?:\d+\.?\d*e[+-]?\d+|[=+@-].*)$/i.test(number) ||
      number.includes("�");
    return {
      data: { companyId: match?.id ?? "", trackingNumber: number, orderNumber },
      name: match?.code ?? key,
      code: bad ? "bad_row" : !match?.active ? "unavailable" : "unchecked",
    };
  });
  const orders = new Map<string, ImportLine>();
  const numbers = new Map<string, ImportLine>();
  for (const line of result) {
    const { orderNumber, companyId, trackingNumber } = line.data;
    const key = companyId + ":" + trackingNumber.toUpperCase();
    if (orderNumber && orders.has(orderNumber)) line.code = orders.get(orderNumber)!.code = "repeat_order";
    if (companyId && trackingNumber && numbers.has(key)) line.code = numbers.get(key)!.code = "repeat_number";
    orders.set(orderNumber, line);
    numbers.set(key, line);
  }
  return result;
}

export function exportCsv(rows: string[][]) {
  const quote = (text: string) => '"' + (/^[\s]*[=+@-]/.test(text) ? "'" : "") + text.replaceAll('"', '""') + '"';
  return new Blob(["\uFEFF", rows.map((row) => row.map(quote).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" });
}
