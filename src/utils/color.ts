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
