import { Table } from "../table";

const DEFAULT_FS = ",";

export type CSVHeaderMode =
  | { header: true }
  | { header: false; columns?: string[] };

export function tableFromCSV(
  text: string,
  FS: string = DEFAULT_FS,
  mode?: CSVHeaderMode
): Table {

  const lines = text
    .split(/\r?\n/)
    .filter(l => l.length > 0);

  let header: string[];
  let start = 0;

  if (mode?.header) {
    header = lines[0].split(FS).map(s => s.trim());
    start = 1;
  } else {
    const colCount = lines[0].split(FS).length;
    header = mode?.columns
      ? [...mode.columns]
      : Array.from({ length: colCount }, (_, i) => `col${i}`);
  }

  const rows: string[][] = lines.slice(start).map(line => {
    const cells = line.split(FS);
    return header.map((_, i) => cells[i] ?? "");
  });

  return new Table(header, rows);
}

export function tableToCSV(
  table: Table,
  FS = ","
): string {
  const esc = (v: string) =>
  v == null
    ? ""
    : /["\n\r,]/.test(v)
      ? `"${v.replace(/"/g, '""')}"`
      : v;

  const head = table.header.map(esc).join(FS);

  const body = table.rows.map(row =>
    row.map(esc).join(FS)
  );

  return [head, ...body].join("\r\n");
}

export function tableToCSVBlob(
  table: Table,
  FS = ","
): Blob {
  
  return new Blob([tableToCSV(table,FS)], { type: "text/csv; charset=utf-8" });
} 