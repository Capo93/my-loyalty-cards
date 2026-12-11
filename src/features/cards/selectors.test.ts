import { SAMPLE_BRANDS } from './catalog';
import { cardTitle, countLabel, filterBrands, filterSummaries, summarizeBrands } from './selectors';
import { makeCard } from './testUtils';

describe('selectors', () => {
  const cards = [
    makeCard({ brandId: 'sport-vetta' }),
    makeCard({ brandId: 'mercato-verde', alias: 'Laura' }),
    makeCard({ brandId: 'mercato-verde', alias: 'Personale' }),
    makeCard({ brandId: 'caffe-bruno' }),
  ];

  it('un riquadro per brand con carte, in ordine alfabetico', () => {
    const summaries = summarizeBrands(SAMPLE_BRANDS, cards);
    expect(summaries.map((s) => s.brand.name)).toEqual([
      'Caffè Bruno',
      'Mercato Verde',
      'Sport Vetta',
    ]);
    expect(summaries[1]?.cards.map((c) => c.alias)).toEqual(['Laura', 'Personale']);
  });

  it('filtra per brand (senza accenti) o alias', () => {
    const summaries = summarizeBrands(SAMPLE_BRANDS, cards);
    expect(filterSummaries(summaries, 'caffe').map((s) => s.brand.id)).toEqual(['caffe-bruno']);
    expect(filterSummaries(summaries, 'laura').map((s) => s.brand.id)).toEqual(['mercato-verde']);
    expect(filterSummaries(summaries, '  ')).toHaveLength(3);
    expect(filterSummaries(summaries, 'zzz')).toHaveLength(0);
  });

  it('filtra il catalogo brand', () => {
    expect(filterBrands(SAMPLE_BRANDS, 'sole').map((b) => b.id)).toEqual(['farmacia-sole']);
    expect(filterBrands(SAMPLE_BRANDS, '')[0]?.name).toBe('Caffè Bruno');
  });

  it('etichette', () => {
    expect(countLabel(14, 8)).toBe('14 carte · 8 brand');
    expect(countLabel(1, 1)).toBe('1 carta · 1 brand');
    const brand = SAMPLE_BRANDS[0]!;
    expect(cardTitle(makeCard({ brandId: brand.id }), brand)).toBe(brand.name);
  });
});
