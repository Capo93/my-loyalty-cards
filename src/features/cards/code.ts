import { encodeCode128, isCode128Encodable } from '@/utils/code128';
import { encodeEan13, formatEan13, isValidEan13 } from '@/utils/ean13';
import { encodeQr, type QrMatrix } from '@/utils/qr';
import { groupDigits } from '@/utils/text';

import type { CodeFormat } from './types';

/** Oltre questa lunghezza un barcode lineare diventa troppo fitto per la cassa. */
export const MAX_LINEAR_LENGTH = 40;

export type RenderableCode =
  | { kind: 'linear'; symbology: 'EAN-13' | 'Code 128'; modules: boolean[] }
  | { kind: 'matrix'; symbology: 'QR code'; matrix: QrMatrix }
  | { kind: 'invalid' };

/** Sceglie la simbologia: EAN-13 se il numero è un EAN-13 valido, altrimenti Code 128. */
export function buildCode(number: string, format: CodeFormat): RenderableCode {
  const value = number.trim();
  if (value.length === 0) return { kind: 'invalid' };
  try {
    // Un barcode oltre MAX_LINEAR_LENGTH sarebbe illeggibile in cassa: si mostra come QR.
    if (format === 'qr' || value.length > MAX_LINEAR_LENGTH) {
      return { kind: 'matrix', symbology: 'QR code', matrix: encodeQr(value) };
    }
    if (isValidEan13(value)) {
      return { kind: 'linear', symbology: 'EAN-13', modules: encodeEan13(value) };
    }
    if (isCode128Encodable(value)) {
      return { kind: 'linear', symbology: 'Code 128', modules: encodeCode128(value) };
    }
  } catch {
    return { kind: 'invalid' };
  }
  return { kind: 'invalid' };
}

export function formatCardNumber(number: string): string {
  return isValidEan13(number) ? formatEan13(number) : groupDigits(number);
}

export function formatLabel(format: CodeFormat): string {
  return format === 'qr' ? 'QR code' : 'Barcode';
}

/** Nome leggibile del formato rilevato in scansione (tipi di expo-camera). */
export function scannedSymbologyLabel(type: string): string {
  const labels: Record<string, string> = {
    ean13: 'EAN-13',
    ean8: 'EAN-8',
    upc_a: 'UPC-A',
    upc_e: 'UPC-E',
    code128: 'Code 128',
    code39: 'Code 39',
    code93: 'Code 93',
    itf14: 'ITF-14',
    codabar: 'Codabar',
    qr: 'QR code',
    pdf417: 'PDF417',
    aztec: 'Aztec',
    datamatrix: 'Data Matrix',
  };
  return labels[type] ?? type.toUpperCase();
}

/**
 * Formato da salvare per un codice scansionato: i 2D si salvano come QR, i lineari come barcode,
 * a meno che siano troppo lunghi per restare leggibili.
 */
export function formatFromScan(type: string, data: string): CodeFormat {
  if (['qr', 'aztec', 'datamatrix', 'pdf417'].includes(type)) return 'qr';
  return data.trim().length > MAX_LINEAR_LENGTH ? 'qr' : 'barcode';
}
