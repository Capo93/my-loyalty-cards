import { contrastRatio, isHexColor, mixColors, readableTextColor, stackTone } from './color';

describe('color', () => {
  it('riconosce i colori esadecimali a 6 cifre', () => {
    expect(isHexColor('#8DB872')).toBe(true);
    expect(isHexColor('8DB872')).toBe(false);
    expect(isHexColor('#FFF')).toBe(false);
  });

  it('miscela due colori', () => {
    expect(mixColors('#000000', '#FFFFFF', 0)).toBe('#000000');
    expect(mixColors('#000000', '#FFFFFF', 1)).toBe('#FFFFFF');
    expect(mixColors('#000000', '#FFFFFF', 0.5)).toBe('#808080');
  });

  it('la carta davanti ha il colore pieno, quelle dietro schiariscono', () => {
    expect(stackTone('#8DB872', 0)).toBe('#8DB872');
    expect(stackTone('#8DB872', 1)).not.toBe('#8DB872');
    expect(stackTone('#8DB872', 10)).toBe(stackTone('#8DB872', 3));
  });
});

describe('contrasto WCAG', () => {
  it('calcola il rapporto di contrasto', () => {
    expect(contrastRatio('#FFFFFF', '#000000')).toBeCloseTo(21, 0);
    expect(contrastRatio('#777777', '#777777')).toBe(1);
  });

  it('usa testo bianco su sfondi scuri e scuro su sfondi chiari', () => {
    expect(readableTextColor('#E30613')).toBe('#FFFFFF');
    expect(readableTextColor('#1F5BE6')).toBe('#FFFFFF');
    expect(readableTextColor('#F5C84C')).toBe('#111827');
    expect(readableTextColor('#FFFFFF')).toBe('#111827');
  });
});
