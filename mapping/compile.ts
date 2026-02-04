import type { ColumnMapping, MappingEntry } from "./types";

export function compile(
  headers: string[],
  mapping: MappingEntry[]
): ColumnMapping[] {
  return mapping.map(({ source, target, modifier, args }) => {
    const index = headers.indexOf(source);

    return {
      source,
      target,
      index,      // -1 means: source column missing → fill with ""
      modifier,
      args,
    };
  });
}