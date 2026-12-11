import { buildCode, formatCardNumber, formatFromScan, scannedSymbologyLabel } from './code';

describe('code', () => {
  it('usa EAN-13 per numeri EAN validi, Code 128 per gli altri', () => {
    expect(buildCode('4006381333931', 'barcode')).toMatchObject({
      kind: 'linear',
      symbology: 'EAN-13',
    });
    expect(buildCode('8012345674821', 'barcode')).toMatchObject({
      kind: 'linear',
      symbology: 'Code 128',
    });
    expect(buildCode('8012345674821', 'qr')).toMatchObject({ kind: 'matrix' });
    expect(buildCode('', 'barcode')).toEqual({ kind: 'invalid' });
    expect(buildCode('caffè', 'barcode')).toEqual({ kind: 'invalid' });
    expect(buildCode('1'.repeat(41), 'barcode')).toMatchObject({ kind: 'matrix' });
    expect(buildCode('1'.repeat(41), 'qr')).toMatchObject({ kind: 'matrix' });
  });

  it('formatta il numero', () => {
    expect(formatCardNumber('4006381333931')).toBe('4 006381 333931');
    expect(formatCardNumber('12345678')).toBe('1234 5678');
  });

  it('interpreta i tipi rilevati in scansione', () => {
    expect(scannedSymbologyLabel('ean13')).toBe('EAN-13');
    expect(scannedSymbologyLabel('foo')).toBe('FOO');
    expect(formatFromScan('qr', '1')).toBe('qr');
    expect(formatFromScan('datamatrix', '1')).toBe('qr');
    expect(formatFromScan('code128', '12345')).toBe('barcode');
    expect(formatFromScan('code128', 'A'.repeat(41))).toBe('qr');
  });
});
