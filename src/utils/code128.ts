/**
 * Codifica Code 128 (set B per testo ASCII stampabile, set C per numeri di lunghezza pari).
 * Ogni pattern è la sequenza di larghezze barra/spazio (6 elementi, 11 moduli).
 */
// prettier-ignore
const PATTERNS = [
  '212222', '222122', '222221', '121223', '121322', '131222', '122213', '122312', '132212', '221213',
  '221312', '231212', '112232', '122132', '122231', '113222', '123122', '123221', '223211', '221132',
  '221231', '213212', '223112', '312131', '311222', '321122', '321221', '312212', '322112', '322211',
  '212123', '212321', '232121', '111323', '131123', '131321', '112313', '132113', '132311', '211313',
  '231113', '231311', '112133', '112331', '132131', '113123', '113321', '133121', '313121', '211331',
  '231131', '213113', '213311', '213131', '311123', '311321', '331121', '312113', '312311', '332111',
  '314111', '221411', '431111', '111224', '111422', '121124', '121421', '141122', '141221', '112214',
  '112412', '122114', '122411', '142112', '142211', '241211', '221114', '413111', '241112', '134111',
  '111242', '121142', '121241', '114212', '124112', '124211', '411212', '421112', '421211', '212141',
  '214121', '412121', '111143', '111341', '131141', '114113', '114311', '411113', '411311', '113141',
  '114131', '311141', '411131', '211412', '211214', '211232',
] as const;

const STOP_PATTERN = '2331112';
const START_B = 104;
const START_C = 105;

export const CODE128_PATTERNS: readonly string[] = PATTERNS;

export function isCode128Encodable(value: string): boolean {
  return value.length > 0 && /^[\x20-\x7E]+$/.test(value);
}

/** Valori dei simboli, inclusi start e checksum (stop escluso). */
export function code128Values(value: string): number[] {
  if (!isCode128Encodable(value)) {
    throw new Error('Code 128: sono ammessi solo caratteri ASCII stampabili');
  }
  const useSetC = /^\d+$/.test(value) && value.length % 2 === 0 && value.length >= 4;
  const data: number[] = [];
  if (useSetC) {
    for (let i = 0; i < value.length; i += 2) data.push(Number(value.slice(i, i + 2)));
  } else {
    for (const ch of value) data.push(ch.charCodeAt(0) - 32);
  }
  const start = useSetC ? START_C : START_B;
  const checksum = data.reduce((acc, v, i) => acc + v * (i + 1), start) % 103;
  return [start, ...data, checksum];
}

/** Moduli del simbolo (true = barra scura). */
export function encodeCode128(value: string): boolean[] {
  const widths = code128Values(value)
    .map((v) => PATTERNS[v] ?? '')
    .join('')
    .concat(STOP_PATTERN);
  const modules: boolean[] = [];
  widths.split('').forEach((w, i) => {
    for (let k = 0; k < Number(w); k++) modules.push(i % 2 === 0);
  });
  return modules;
}
