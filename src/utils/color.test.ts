import { isHexColor, mixColors, stackTone } from './color';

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
