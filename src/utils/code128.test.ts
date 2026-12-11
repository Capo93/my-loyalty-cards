import { CODE128_PATTERNS, code128Values, encodeCode128, isCode128Encodable } from './code128';

describe('code128', () => {
  it('ha 106 pattern da 11 moduli ciascuno, tutti distinti', () => {
    expect(CODE128_PATTERNS).toHaveLength(106);
    for (const p of CODE128_PATTERNS) {
      expect(p.split('').reduce((a, c) => a + Number(c), 0)).toBe(11);
    }
    expect(new Set(CODE128_PATTERNS).size).toBe(106);
  });

  it('calcola il checksum modulo 103 pesato per posizione (set B)', () => {
    // P=48 J=42 J=42 1=17 2=18 3=19 C=35 → (104 + 48 + 84 + 126 + 68 + 90 + 114 + 245) % 103 = 55
    expect(code128Values('PJJ123C')).toEqual([104, 48, 42, 42, 17, 18, 19, 35, 55]);
  });

  it('usa il set C per numeri di lunghezza pari', () => {
    const values = code128Values('123456');
    expect(values).toEqual([105, 12, 34, 56, (105 + 12 + 34 * 2 + 56 * 3) % 103]);
  });

  it('produce barre e spazi: start + dati + checksum (11 moduli) + stop (13)', () => {
    const modules = encodeCode128('ABC');
    expect(modules).toHaveLength(11 * 5 + 13);
    expect(modules[0]).toBe(true);
    expect(modules.at(-1)).toBe(true);
  });

  it('accetta solo ASCII stampabile', () => {
    expect(isCode128Encodable('Carta 42')).toBe(true);
    expect(isCode128Encodable('caffè')).toBe(false);
    expect(isCode128Encodable('')).toBe(false);
    expect(() => encodeCode128('caffè')).toThrow();
  });
});
