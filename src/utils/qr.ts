import QRCode from 'qrcode';

export interface QrMatrix {
  size: number;
  /** Riga per riga, true = modulo scuro. */
  modules: boolean[];
}

/** Matrice di un QR code (correzione d'errore M). */
export function encodeQr(value: string): QrMatrix {
  const qr = QRCode.create(value, { errorCorrectionLevel: 'M' });
  const { size, data } = qr.modules;
  return { size, modules: Array.from(data, (bit) => bit === 1) };
}
