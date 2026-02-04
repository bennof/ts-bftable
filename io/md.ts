import { Table } from "../table";

export function tableToMarkdown(t: Table): string {
  const headerLine = `| ${t.header.join(" | ")} |`;
  const sepLine = `| ${t.header.map(() => "---").join(" | ")} |`;

  const rows = t.rows.map(row =>
    `| ${row.join(" | ")} |`
  );

  return [headerLine, sepLine, ...rows].join("\n");
}