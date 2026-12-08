/**
 * Single-byte wrong-encoding labels understood by the WHATWG TextDecoder.
 * All of these map every byte 0-255 to a distinct character, so the damage can be undone exactly.
 */
export const WRONG_ENCODINGS = ["windows-1252", "windows-1251", "windows-1250", "koi8-r", "windows-1253"] as const;
export type WrongEncoding = (typeof WRONG_ENCODINGS)[number];

export const ENCODING_LABELS: Record<WrongEncoding, string> = {
  "windows-1252": "Western (Windows-1252)",
  "windows-1251": "Cyrillic (Windows-1251)",
  "windows-1250": "Central European (Windows-1250)",
  "koi8-r": "Russian (KOI8-R)",
  "windows-1253": "Greek (Windows-1253)",
};

/** Short labels for the dial ticks. */
export const ENCODING_SHORT: Record<WrongEncoding, string> = {
  "windows-1252": "Western",
  "windows-1251": "Cyrillic",
  "windows-1250": "Central EU",
  "koi8-r": "KOI8-R",
  "windows-1253": "Greek",
};

export function isWrongEncoding(value: unknown): value is WrongEncoding {
  return WRONG_ENCODINGS.some((e) => e === value);
}

/** Encode as UTF-8, then (wrongly) read those bytes as `wrong`. This is how real mojibake happens. */
export function garble(original: string, wrong: WrongEncoding): string {
  return new TextDecoder(wrong).decode(new TextEncoder().encode(original));
}

/** Only non-ASCII characters change, so a puzzle sentence must contain some. */
export function isGarblable(original: string, wrong: WrongEncoding): boolean {
  return garble(original, wrong) !== original;
}

const reverseTables = new Map<WrongEncoding, Map<string, number>>();

function reverseTable(enc: WrongEncoding): Map<string, number> {
  const cached = reverseTables.get(enc);
  if (cached) return cached;
  const decoder = new TextDecoder(enc);
  const table = new Map<string, number>();
  for (let b = 0; b < 256; b++) table.set(decoder.decode(Uint8Array.of(b)), b);
  reverseTables.set(enc, table);
  return table;
}

/**
 * Undo the damage: turn each character back into the byte `enc` would have read, then decode those bytes as UTF-8.
 * With the right encoding this returns the original text; with a wrong one it returns more gibberish.
 */
export function ungarble(garbled: string, enc: WrongEncoding): string {
  const table = reverseTable(enc);
  const bytes: number[] = [];
  for (const ch of garbled) bytes.push(table.get(ch) ?? 0x3f);
  return new TextDecoder("utf-8").decode(Uint8Array.from(bytes));
}
