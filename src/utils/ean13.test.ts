import {
  EAN13_MODULE_COUNT,
  ean13CheckDigit,
  encodeEan13,
  formatEan13,
  isValidEan13,
} from './ean13';

describe('ean13', () => {
  it('calcola la cifra di controllo', () => {
    expect(ean13CheckDigit('400638133393')).toBe(1);
    expect(ean13CheckDigit('801234567482')).toBe(4);
  });

  it('valida lunghezza, cifre e controllo', () => {
    expect(isValidEan13('4006381333931')).toBe(true);
    expect(isValidEan13('4006381333932')).toBe(false);
    expect(isValidEan13('400638133393')).toBe(false);
    expect(isValidEan13('40063813339a1')).toBe(false);
  });

  it('produce 95 moduli con guardie ai lati e al centro', () => {
    const modules = encodeEan13('4006381333931');
    expect(modules).toHaveLength(EAN13_MODULE_COUNT);
    const bits = modules.map((m) => (m ? '1' : '0')).join('');
    expect(bits.startsWith('101')).toBe(true);
    expect(bits.endsWith('101')).toBe(true);
    expect(bits.slice(45, 50)).toBe('01010');
    // Prima cifra 4 → parità LGLLGG; seconda cifra 0 in L = 0001101.
    expect(bits.slice(3, 10)).toBe('0001101');
  });

  it('rifiuta numeri non validi', () => {
    expect(() => encodeEan13('123')).toThrow();
  });

  it('formatta come sulle carte', () => {
    expect(formatEan13('8012345674821')).toBe('8 012345 674821');
  });
});
