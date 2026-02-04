import type { ModifierRegistry } from "./types";

// ─────────────────────────────
// Universal transformations
// ─────────────────────────────

// Date → DD.MM.YYYY
export function toGermanDate(value: string): string {
  if (!value) return "";

  // already DD.MM.YYYY
  const de = /^(\d{2})\.(\d{2})\.(\d{4})$/;
  if (de.test(value)) return value;

  // ISO / YYYY-MM-DD
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/;
  const isoMatch = value.match(iso);
  if (isoMatch) {
    const [, y, m, d] = isoMatch;
    return `${d}.${m}.${y}`;
  }

  // DD/MM/YYYY or DD-MM-YYYY
  const alt = /^(\d{2})[\/-](\d{2})[\/-](\d{4})$/;
  const altMatch = value.match(alt);
  if (altMatch) {
    const [, d, m, y] = altMatch;
    return `${d}.${m}.${y}`;
  }

  return value; // unknown format → unchanged
}

// Gender → m / w / d
export function normalizeGender(value: string): string {
  if (!value) return "";

  const v = value.trim().toLowerCase();

  if (["m", "maennlich", "männlich", "male"].includes(v)) return "m";
  if (["w", "weiblich", "female"].includes(v)) return "w";
  if (["d", "divers"].includes(v)) return "d";

  return "";
}

// Yes / No → J / N
export function normalizeYesNo(value: string): string {
  if (!value) return "";

  const v = value.trim().toLowerCase();

  if (["j", "ja", "yes", "y", "true", "1"].includes(v)) return "J";
  if (["n", "nein", "no", "false", "0"].includes(v)) return "N";

  return "";
}

// ─────────────────────────────
// Default modifier registry
// ─────────────────────────────

export const defaultModifiers: ModifierRegistry = {
  toGermanDate: (value) => toGermanDate(value),
  normalizeGender: (value) => normalizeGender(value),
  normalizeYesNo: (value) => normalizeYesNo(value),
};