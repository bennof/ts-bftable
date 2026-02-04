/**
 * Table - Immutable tabular data structure with functional API
 *
 * BASIC INFO:
 * - length()           Get number of rows
 * - columns()          Get column names (alias)
 * - columnCount()      Get number of columns
 * - isEmpty()          Check if table is empty
 * - getHeader()        Get column names
 * - getRows()          Get all rows
 * - getRow(index)      Get single row
 * - getColumn(name)    Get all values from column
 *
 * FUNCTIONAL TRANSFORMS:
 * - map(fn)            Transform each row
 * - filter(fn)         Filter rows by condition
 * - reduce(fn, init)   Reduce rows to single value
 * - sort(col, cmp)     Sort by column
 * - reverse()          Reverse row order
 * - slice(start, end)  Get subset of rows
 *
 * COLUMN OPERATIONS:
 * - select(cols)           Keep only specified columns
 * - exclude(cols)          Remove specified columns
 * - renameColumn(old, new) Rename a column
 * - addColumn(name, fn)    Add computed column
 * - updateColumn(name, fn) Update column values
 * - removeColumn(name)     Remove a column
 *
 * ROW OPERATIONS:
 * - addRow(row)         Add new row
 * - removeRow(index)    Remove row by index
 * - updateRow(index, fn) Update row by index
 *
 * SEARCH & QUERY:
 * - findRows(col, val)  Find rows where column equals value
 * - search(query)       Search across all columns
 *
 * UTILITIES:
 * - clone()             Create deep copy
 *
 * All operations return a new Table instance (immutable).
 */

export type Row = string[];
export type SortIndex = string | null;
export type Comparator<T = string> = (a: T, b: T) => number;

export type TableColumnMapping = {
  source: string;
  target: string;
  index: number;
  modifier?: string;
};

export const comparators = {
  number: ((a: number, b: number) => a - b) as Comparator<number>,
  string: ((a: string, b: string) => a.localeCompare(b)) as Comparator<string>,
  any: ((a: any, b: any) =>
    String(a).localeCompare(String(b))) as Comparator<any>,
};

export class Table {
  readonly header: string[];
  readonly rows: Row[];
  readonly sortedBy: SortIndex;

  constructor(header: string[], rows: Row[] = [], sortedBy: SortIndex = null) {
    this.header = [...header];
    this.rows = rows.map((r) => [...r]);
    this.sortedBy = sortedBy;
  }

  // ─────────────────────────────
  // Basic info
  // ─────────────────────────────
  length(): number {
    return this.rows.length;
  }

  columns(): string[] {
    return [...this.header];
  }

  getHeader(): string[] {
    return [...this.header];
  }

  getRows(): string[][] {
    return this.rows.map((r) => [...r]);
  }

  columnCount(): number {
    return this.header.length;
  }

  isEmpty(): boolean {
    return this.rows.length === 0;
  }

  // NEW: Get specific row
  getRow(index: number): Row | undefined {
    return this.rows[index] ? [...this.rows[index]] : undefined;
  }

  // NEW: Get column values
  getColumn(column: string): string[] {
    const colIndex = this.header.indexOf(column);
    if (colIndex < 0) return [];
    return this.rows.map((r) => r[colIndex] ?? "");
  }

  // ─────────────────────────────
  // Functional-style transforms
  // ─────────────────────────────
  map(fn: (row: Row, i: number) => Row): Table {
    return new Table(this.header, this.rows.map(fn));
  }

  filter(fn: (row: Row, i: number) => boolean): Table {
    return new Table(this.header, this.rows.filter(fn));
  }

  reduce<T>(fn: (acc: T, row: Row) => T, init: T): T {
    return this.rows.reduce(fn, init);
  }

  sort(column: string, cmp: Comparator = comparators.any): Table {
    const colIndex = this.header.indexOf(column);

    if (colIndex < 0) return this;

    const rows = [...this.rows].sort((a, b) =>
      cmp(a[colIndex] ?? "", b[colIndex] ?? ""),
    );

    return new Table(this.header, rows, column);
  }

  // NEW: Reverse sort order
  reverse(): Table {
    return new Table(this.header, [...this.rows].reverse(), this.sortedBy);
  }

  // NEW: Chain-friendly slice
  slice(start?: number, end?: number): Table {
    return new Table(this.header, this.rows.slice(start, end), this.sortedBy);
  }

  // ─────────────────────────────
  // Column operations
  // ─────────────────────────────

  select(cols: string[]): Table {
    const indices = cols.map((c) => this.header.indexOf(c));

    const rows = this.rows.map((r) => indices.map((i) => (i >= 0 ? r[i] : "")));

    const newHeader = indices.map((i) => (i >= 0 ? this.header[i] : ""));

    return new Table(newHeader, rows);
  }

  // NEW: Exclude columns
  exclude(cols: string[]): Table {
    const keep = this.header.filter((h) => !cols.includes(h));
    return this.select(keep);
  }

  // NEW: Rename column
  renameColumn(oldName: string, newName: string): Table {
    const newHeader = this.header.map((h) => (h === oldName ? newName : h));
    return new Table(
      newHeader,
      this.rows,
      this.sortedBy === oldName ? newName : this.sortedBy,
    );
  }

  addColumn(name: string, fn: (row: Row, i: number) => string): Table {
    const rows = this.rows.map((r, i) => [...r, fn(r, i)]);
    return new Table([...this.header, name], rows);
  }

  updateColumn(
    column: string,
    fn: (row: Row, rowIndex: number) => string,
  ): Table {
    const colIndex = this.header.indexOf(column);

    // ignore if column not found
    if (colIndex < 0) return this;

    const newRows = this.rows.map((row, i) => {
      const next = [...row];
      next[colIndex] = fn(row, i);
      return next;
    });

    return new Table(this.header, newRows, this.sortedBy);
  }

  // NEW: Remove column
  removeColumn(column: string): Table {
    return this.exclude([column]);
  }

  // ─────────────────────────────
  // Row operations
  // ─────────────────────────────

  // NEW: Add row
  addRow(row: Row): Table {
    // Pad or truncate row to match header length
    const paddedRow = [...row];
    while (paddedRow.length < this.header.length) paddedRow.push("");
    paddedRow.length = this.header.length;

    return new Table(this.header, [...this.rows, paddedRow], this.sortedBy);
  }

  // NEW: Remove row by index
  removeRow(index: number): Table {
    if (index < 0 || index >= this.rows.length) return this;
    const rows = this.rows.filter((_, i) => i !== index);
    return new Table(this.header, rows, this.sortedBy);
  }

  // NEW: Update row
  updateRow(index: number, fn: (row: Row) => Row): Table {
    if (index < 0 || index >= this.rows.length) return this;

    const rows = this.rows.map((r, i) => (i === index ? fn([...r]) : r));
    return new Table(this.header, rows, this.sortedBy);
  }

  // ─────────────────────────────
  // Search & Query
  // ─────────────────────────────

  // NEW: Find rows where column matches value
  findRows(column: string, value: string): Table {
    const colIndex = this.header.indexOf(column);
    if (colIndex < 0) return new Table(this.header, []);

    return this.filter((row) => row[colIndex] === value);
  }

  // NEW: Search in all columns
  search(query: string): Table {
    const lowerQuery = query.toLowerCase();
    return this.filter((row) =>
      row.some((cell) => cell.toLowerCase().includes(lowerQuery)),
    );
  }

  // ─────────────────────────────
  // Utilities
  // ─────────────────────────────

  clone(): Table {
    return new Table(this.header, this.rows, this.sortedBy);
  }
}
