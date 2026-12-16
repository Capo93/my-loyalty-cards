import { TEST_BRANDS } from '@/features/cards/testFixtures';
import { makeCard } from '@/features/cards/testUtils';

import { mergeData, parseSnapshot, serializeSnapshot, TOMBSTONE_TTL_DAYS } from './snapshot';

const NOW = new Date('2026-12-13T10:00:00.000Z');
const empty = { customBrands: [], cards: [], deletedCards: {} };
const custom = { ...TEST_BRANDS[0]!, id: 'custom-1' };

describe('mergeData', () => {
  it('per ogni carta vince la modifica più recente', () => {
    const base = makeCard({ brandId: 'esselunga' });
    const local = { ...base, alias: 'Telefono', updatedAt: '2026-12-10T00:00:00.000Z' };
    const remote = { ...base, alias: 'Tablet', updatedAt: '2026-12-11T00:00:00.000Z' };
    const merged = mergeData({ ...empty, cards: [local] }, { ...empty, cards: [remote] }, NOW);
    expect(merged.cards).toEqual([remote]);
  });

  it('a parità di data tiene la versione locale; senza updatedAt usa createdAt', () => {
    const base = makeCard({ brandId: 'esselunga' });
    const merged = mergeData(
      { ...empty, cards: [{ ...base, alias: 'Locale' }] },
      { ...empty, cards: [{ ...base, alias: 'Remota' }] },
      NOW,
    );
    expect(merged.cards[0]?.alias).toBe('Locale');
  });

  it('unisce carte diverse dei due dispositivi', () => {
    const a = makeCard({ brandId: 'esselunga' });
    const b = makeCard({ brandId: 'custom-1' });
    const merged = mergeData(
      { ...empty, cards: [a] },
      { customBrands: [custom], cards: [b], deletedCards: {} },
      NOW,
    );
    expect(merged.cards.map((c) => c.id)).toEqual([a.id, b.id]);
    expect(merged.customBrands).toEqual([custom]);
  });

  it('una carta eliminata non ricompare, a meno che sia stata modificata dopo', () => {
    const card = { ...makeCard({ brandId: 'esselunga' }), updatedAt: '2026-12-01T00:00:00.000Z' };
    const deleted = { [card.id]: '2026-12-05T00:00:00.000Z' };
    expect(
      mergeData({ ...empty, deletedCards: deleted }, { ...empty, cards: [card] }, NOW).cards,
    ).toEqual([]);
    const edited = { ...card, updatedAt: '2026-12-06T00:00:00.000Z' };
    expect(
      mergeData({ ...empty, deletedCards: deleted }, { ...empty, cards: [edited] }, NOW).cards,
    ).toEqual([edited]);
  });

  it('scarta i tombstone scaduti; una carta di un brand sconosciuto resta con un segnaposto', () => {
    const old = new Date(NOW.getTime() - (TOMBSTONE_TTL_DAYS + 1) * 86_400_000).toISOString();
    const orphan = makeCard({ brandId: 'custom-sparito' });
    const merged = mergeData(
      { ...empty, deletedCards: { vecchia: old, recente: '2026-12-12T00:00:00.000Z' } },
      { ...empty, cards: [orphan] },
      NOW,
    );
    expect(merged.deletedCards).toEqual({ recente: '2026-12-12T00:00:00.000Z' });
    expect(merged.cards).toEqual([orphan]);
    expect(merged.customBrands).toEqual([
      expect.objectContaining({ id: 'custom-sparito', name: 'Brand non disponibile' }),
    ]);
  });

  it('senza file nel cloud restituisce i dati locali', () => {
    const card = makeCard({ brandId: 'esselunga' });
    expect(mergeData({ ...empty, cards: [card] }, null, NOW).cards).toEqual([card]);
  });
});

describe('parseSnapshot', () => {
  it('rilegge ciò che scrive e scarta solo i record non validi', () => {
    const card = makeCard({ brandId: 'esselunga' });
    const text = serializeSnapshot({ ...empty, cards: [card] }, NOW);
    const raw = JSON.parse(text) as { cards: unknown[] };
    raw.cards.push({ id: 'rotta' });
    const parsed = parseSnapshot(JSON.stringify(raw));
    expect(parsed.cards).toEqual([card]);
    expect(parsed.unreadable).toBe(1);
    expect(parsed).toMatchObject({ schemaVersion: 1, updatedAt: NOW.toISOString() });
  });

  it('rifiuta file illeggibili o di una versione futura', () => {
    expect(() => parseSnapshot('{rotto')).toThrow('non è leggibile');
    expect(() =>
      parseSnapshot(
        JSON.stringify({ schemaVersion: 99, updatedAt: '', customBrands: [], cards: [] }),
      ),
    ).toThrow('versione più recente');
  });

  it('conserva i campi sconosciuti e rifiuta date non valide', () => {
    const card = { ...makeCard({ brandId: 'esselunga' }), futureField: 'x' };
    const parsed = parseSnapshot(
      JSON.stringify({
        schemaVersion: 1,
        updatedAt: NOW.toISOString(),
        customBrands: [],
        cards: [card, { ...makeCard({ brandId: 'esselunga' }), updatedAt: 'ieri' }],
        deletedCards: { a: 'non-una-data' },
      }),
    );
    expect(parsed.cards).toEqual([card]);
    expect(parsed.deletedCards).toEqual({});
    expect(parsed.unreadable).toBe(2);
  });
});
