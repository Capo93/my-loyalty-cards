/** Codifica EAN-13 in moduli (true = barra scura). Funzioni pure, senza dipendenze. */

const L_CODES = [
  '0001101',
  '0011001',
  '0010011',
  '0111101',
  '0100011',
  '0110001',
  '0101111',
  '0111011',
  '0110111',
  '0001011',
] as const;

/** Parità della prima metà in base alla prima cifra. */
const PARITY = [
  'LLLLLL',
  'LLGLGG',
  'LLGGLG',
  'LLGGGL',
  'LGLLGG',
  'LGGLLG',
  'LGGGLL',
  'LGLGLG',
  'LGLGGL',
  'LGGLGL',
] as const;

const invert = (bits: string): string =>
  bits
    .split('')
    .map((b) => (b === '1' ? '0' : '1'))
    .join('');

const R_CODES = L_CODES.map(invert);
const G_CODES = R_CODES.map((code) => code.split('').reverse().join(''));

export const EAN13_MODULE_COUNT = 95;

/** Cifra di controllo per le prime 12 cifre. */
export function ean13CheckDigit(first12: string): number {
  const sum = first12.split('').reduce((acc, ch, i) => acc + Number(ch) * (i % 2 === 0 ? 1 : 3), 0);
  return (10 - (sum % 10)) % 10;
}

export function isValidEan13(value: string): boolean {
  if (!/^\d{13}$/.test(value)) return false;
  return ean13CheckDigit(value.slice(0, 12)) === Number(value[12]);
}

/** Restituisce i 95 moduli del simbolo; lancia un errore se il numero non è un EAN-13 valido. */
export function encodeEan13(value: string): boolean[] {
  if (!isValidEan13(value)) {
    throw new Error(`EAN-13 non valido: ${value}`);
  }
  const digits = value.split('').map(Number);
  const first = digits[0] ?? 0;
  const parity = PARITY[first] ?? PARITY[0];
  let bits = '101';
  for (let i = 1; i <= 6; i++) {
    const d = digits[i] ?? 0;
    bits += parity[i - 1] === 'L' ? L_CODES[d] : G_CODES[d];
  }
  bits += '01010';
  for (let i = 7; i <= 12; i++) {
    bits += R_CODES[digits[i] ?? 0];
  }
  bits += '101';
  return bits.split('').map((b) => b === '1');
}

/** Formato leggibile "8 012345 674821". */
export function formatEan13(value: string): string {
  return `${value.slice(0, 1)} ${value.slice(1, 7)} ${value.slice(7)}`;
}
