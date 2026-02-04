import * as XLSX from "xlsx";
import { Table } from "../table";


export async function tableFromExcel(blob: Blob): Promise<Table> {
  const buffer = await blob.arrayBuffer();

  const workbook = XLSX.read(buffer, {
    type: "array",
    cellDates: false
  });

  const sheetName = workbook.SheetNames[0];
  if (!sheetName) {
    return new Table([], []);
  }

  const sheet = workbook.Sheets[sheetName];

  const data: unknown[][] = XLSX.utils.sheet_to_json(sheet, {
    header: 1,
    defval: ""
  });

  if (data.length === 0) {
    return new Table([], []);
  }

  const [rawHeader, ...rawRows] = data;

  const header = rawHeader.map(h => String(h ?? "").trim());

  const rows = rawRows.map(r =>
    header.map((_, i) => String(r?.[i] ?? ""))
  );

  return new Table(header, rows);
}
