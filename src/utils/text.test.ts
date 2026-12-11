import { groupDigits, lastDigits, monogram, normalizeForSearch, pluralize } from './text';

describe('text', () => {
  it('genera la sigla del brand', () => {
    expect(monogram('Mercato Verde')).toBe('MV');
    expect(monogram('Caffè Bruno Bar')).toBe('CB');
    expect(monogram('iris')).toBe('IR');
    expect(monogram('  ')).toBe('?');
    expect(monogram('ßß')).toBe('SS');
    expect(monogram('ﬁ ﬂ')).toHaveLength(2);
  });

  it('normalizza per la ricerca (accenti e maiuscole)', () => {
    expect(normalizeForSearch(' Caffè ')).toBe('caffe');
  });

  it('pluralizza', () => {
    expect(pluralize(1, 'carta', 'carte')).toBe('1 carta');
    expect(pluralize(14, 'carta', 'carte')).toBe('14 carte');
  });

  it('formatta i numeri', () => {
    expect(lastDigits('8012345674821')).toBe('4821');
    expect(groupDigits('1234567890')).toBe('1234 5678 90');
  });
});
