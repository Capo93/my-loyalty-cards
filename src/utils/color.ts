const WHITE = '#FFFFFF';
const HEX = /^#([0-9a-f]{6})$/i;

function toRgb(hex: string): [number, number, number] {
  const match = HEX.exec(hex);
  if (!match?.[1]) throw new Error(`Colore non valido: ${hex}`);
  const n = parseInt(match[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function toHex([r, g, b]: [number, number, number]): string {
  return `#${[r, g, b].map((c) => Math.round(c).toString(16).padStart(2, '0')).join('')}`.toUpperCase();
}

export function isHexColor(value: string): boolean {
  return HEX.test(value);
}

/** Miscela due colori: amount 0 = from, 1 = to. */
export function mixColors(from: string, to: string, amount: number): string {
  const t = Math.min(1, Math.max(0, amount));
  const a = toRgb(from);
  const b = toRgb(to);
  return toHex([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]);
}

/**
 * Tonalità vicine del colore del brand per distinguere le carte nella pila.
 * depth 0 = carta davanti (colore pieno); le carte dietro schiariscono progressivamente.
 */
export function stackTone(color: string, depth: number): string {
  return mixColors(color, WHITE, Math.min(depth * 0.12, 0.36));
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = toRgb(hex).map((c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Rapporto di contrasto WCAG tra due colori (1–21). */
export function contrastRatio(a: string, b: string): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

export const LIGHT_TEXT = WHITE;
export const DARK_TEXT = '#111827';

/** Testo bianco o quasi nero, quello con il contrasto maggiore sullo sfondo (WCAG AA ≥ 4.5 quando possibile). */
export function readableTextColor(background: string): string {
  return contrastRatio(background, LIGHT_TEXT) >= contrastRatio(background, DARK_TEXT)
    ? LIGHT_TEXT
    : DARK_TEXT;
}
