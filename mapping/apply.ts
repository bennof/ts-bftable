import { Table } from "../table";
import type { ColumnMapping, ModifierRegistry } from "./types";

export function apply(
  table: Table,
  mapping: ColumnMapping[],
  modifiers?: ModifierRegistry
): Table {
  // new header: exactly as defined by mapping
  const newHeader = mapping.map(m => m.target);

  const rows = table.getRows();

  const newRows = rows.map(row =>
    mapping.map(m => {
      // missing source column → empty string
      const raw = m.index >= 0 ? row[m.index] ?? "" : "";

      if (modifiers && m.modifier) {
        const fn = modifiers[m.modifier];
        if (fn) {
          return fn(raw, row, m.args);
        }
      }

      return raw;
    })
  );

  return new Table(newHeader, newRows);
}