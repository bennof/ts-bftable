import type { MappingEntry } from "./types";

/**
 * Creates an identity mapping from a header.
 * Each column is mapped to itself (source === target).
 */
export function createIdentity(
  header: string[]
): MappingEntry[] {
  return header.map(name => ({
    source: name,
    target: name,
  }));
}