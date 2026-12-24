import { placeholderBrand } from '@/features/cards/catalog';
import { TEST_BRANDS } from '@/features/cards/testFixtures';
import { makeCard } from '@/features/cards/testUtils';
import type { Brand } from '@/features/cards/types';
import { mergeData, SNAPSHOT_SCHEMA_VERSION } from '@/features/sync/snapshot';

import { serializeExport } from './exportFile';
import { ImportFileError, parseImportFile, planImport } from './importCards';

const NOW = new Date('2026-12-24T10:00:00.000Z');
const MERCATO = TEST_BRANDS[0]!;
const LIBRERIA = TEST_BRANDS[1]!;

let seq = 0;
const newId = () => `nuovo-${++seq}`;

const customBrand = (id: string, name: string): Brand => ({
  id,
  name,
  monogram: 'XX',
  color: '#123456',
  onColor: '#FFFFFF',
});

beforeEach(() => {
  seq = 0;
});

describe('parseImportFile', () => {
  it('legge un file di export', () => {
    const card = makeCard({ brandId: MERCATO.id });
    const parsed = parseImportFile(
      serializeExport({ customBrands: [MERCATO], cards: [card] }, NOW),
    );
    expect(parsed.cards).toHaveLength(1);
    expect(parsed.unreadable).toBe(0);
  });

  it.each([
    ['non è JSON', 'ciao', 'Il file non è un export delle carte o è danneggiato.'],
    ['è un altro JSON', '{"foo":1}', 'Il file non è un export delle carte o è danneggiato.'],
    [
      'viene da una versione più recente',
      JSON.stringify({
        schemaVersion: SNAPSHOT_SCHEMA_VERSION + 1,
        updatedAt: NOW.toISOString(),
        customBrands: [],
        cards: [],
      }),
      'Il file è stato creato da una versione più recente dell’app: aggiornala.',
    ],
    [
      'non ha carte',
      serializeExport({ customBrands: [], cards: [] }, NOW),
      'Il file non contiene carte.',
    ],
    [
      'ha solo carte illeggibili',
      JSON.stringify({ schemaVersion: 1, updatedAt: '', customBrands: [], cards: [{ id: 1 }] }),
      'Nessuna carta del file è leggibile.',
    ],
  ])('rifiuta un file che %s', (_case, text, message) => {
    expect(() => parseImportFile(text)).toThrow(new ImportFileError(message));
  });
});

describe('planImport', () => {
  it('salta le carte con stesso brand e codice (spazi ignorati) e aggiunge le altre', () => {
    const existing = makeCard({ brandId: MERCATO.id, number: '4006 3813 3392' });
    const local = { customBrands: [...TEST_BRANDS], cards: [existing] };
    const same = makeCard({ brandId: MERCATO.id, number: '400638133392', alias: 'Diverso' });
    const otherBrand = makeCard({ brandId: LIBRERIA.id, number: '400638133392' });
    const otherCode = makeCard({ brandId: MERCATO.id, number: '123' });

    const plan = planImport(
      local,
      { customBrands: [], cards: [same, otherBrand, otherCode], unreadable: 2 },
      NOW,
      newId,
    );

    expect(plan).toMatchObject({ added: 2, skipped: 1, repeated: 0, unreadable: 2 });
    // Id e date del file restano: la sync le riconosce come le stesse carte del cloud.
    expect(plan.toAdd.cards).toEqual([otherBrand, otherCode]);
    expect(plan.toAdd.customBrands).toEqual([]);
    expect(local.cards).toEqual([existing]);
  });

  it('salta anche le carte ripetute nello stesso file', () => {
    const a = makeCard({ brandId: MERCATO.id, number: '111' });
    const b = makeCard({ brandId: MERCATO.id, number: '1 1 1' });
    const plan = planImport(
      { customBrands: [...TEST_BRANDS], cards: [] },
      { customBrands: [], cards: [a, b], unreadable: 0 },
      NOW,
      newId,
    );
    expect(plan).toMatchObject({ added: 1, skipped: 0, repeated: 1 });
  });

  it('riconosce un brand dell’utente con un altro id ma lo stesso nome', () => {
    const local = { customBrands: [customBrand('custom-locale', 'Palestra Centro')], cards: [] };
    const remoteBrand = customBrand('custom-remoto', '  palestra   centro ');
    const card = makeCard({ brandId: 'custom-remoto', number: '42' });
    const plan = planImport(
      local,
      { customBrands: [remoteBrand], cards: [card], unreadable: 0 },
      NOW,
      newId,
    );
    expect(plan.toAdd.customBrands).toEqual([]);
    expect(plan.toAdd.cards[0]!.brandId).toBe('custom-locale');
  });

  it('collega al catalogo un brand dell’utente con il nome di un brand del catalogo', () => {
    const remoteBrand = customBrand('custom-remoto', '100 montaditos');
    const card = makeCard({ brandId: 'custom-remoto', number: '42' });
    const plan = planImport(
      { customBrands: [], cards: [] },
      { customBrands: [remoteBrand], cards: [card], unreadable: 0 },
      NOW,
      newId,
    );
    expect(plan.toAdd.cards[0]!.brandId).toBe('100-montaditos');
    expect(plan.toAdd.customBrands).toEqual([]);
  });

  it('aggiunge un brand nuovo solo se una carta aggiunta lo usa', () => {
    const nuovo = customBrand('custom-nuovo', 'Gelateria Neve');
    const inutile = customBrand('custom-inutile', 'Senza carte');
    const card = makeCard({ brandId: 'custom-nuovo', number: '7' });
    const plan = planImport(
      { customBrands: [], cards: [] },
      { customBrands: [nuovo, inutile], cards: [card], unreadable: 0 },
      NOW,
      newId,
    );
    expect(plan.toAdd.customBrands).toEqual([nuovo]);
    expect(plan.toAdd.cards[0]!.brandId).toBe('custom-nuovo');
  });

  it('usa un brand segnaposto se il brand della carta non è né nel file né nel catalogo', () => {
    const card = makeCard({ brandId: 'brand-futuro', number: '9' });
    const plan = planImport(
      { customBrands: [], cards: [] },
      { customBrands: [], cards: [card], unreadable: 0 },
      NOW,
      newId,
    );
    expect(plan.toAdd.customBrands).toEqual([
      expect.objectContaining({ id: 'brand-futuro', name: 'Brand non disponibile' }),
    ]);
  });

  it('dà un id nuovo solo se l’id del file è già di un’altra carta locale', () => {
    const local = makeCard({ brandId: MERCATO.id, number: '1' });
    const clash = { ...makeCard({ brandId: MERCATO.id, number: '2' }), id: local.id };
    const plan = planImport(
      { customBrands: [...TEST_BRANDS], cards: [local] },
      { customBrands: [], cards: [clash], unreadable: 0 },
      NOW,
      newId,
    );
    expect(plan.toAdd.cards).toEqual([{ ...clash, id: 'nuovo-1', updatedAt: NOW.toISOString() }]);
  });

  it('rende di nuovo visibile una carta eliminata qui: updatedAt più recente del tombstone', () => {
    const card = makeCard({
      brandId: MERCATO.id,
      number: '5',
      updatedAt: '2026-01-01T00:00:00.000Z',
    });
    const plan = planImport(
      {
        customBrands: [...TEST_BRANDS],
        cards: [],
        deletedCards: { [card.id]: '2026-06-01T00:00:00.000Z' },
      },
      { customBrands: [], cards: [card], unreadable: 0 },
      NOW,
      newId,
    );
    expect(plan.toAdd.cards).toEqual([{ ...card, updatedAt: NOW.toISOString() }]);
  });

  it('non duplica le carte quando la sync unisce l’import con il cloud', () => {
    const original = makeCard({ brandId: MERCATO.id, number: '77' });
    const plan = planImport(
      { customBrands: [...TEST_BRANDS], cards: [] },
      { customBrands: [], cards: [original], unreadable: 0 },
      NOW,
      newId,
    );
    const merged = mergeData(
      { customBrands: [...TEST_BRANDS], cards: plan.toAdd.cards, deletedCards: {} },
      { customBrands: [...TEST_BRANDS], cards: [original], deletedCards: {} },
      NOW,
    );
    expect(merged.cards).toHaveLength(1);
  });

  it('a parità di id vince il brand locale anche se il nome è diverso', () => {
    const local = { customBrands: [customBrand('custom-1', 'Nome locale')], cards: [] };
    const card = makeCard({ brandId: 'custom-1', number: '3' });
    const plan = planImport(
      local,
      { customBrands: [customBrand('custom-1', 'Nome remoto')], cards: [card], unreadable: 0 },
      NOW,
      newId,
    );
    expect(plan.toAdd).toEqual({ customBrands: [], cards: [card] });
  });

  it('un brand del file con l’id di un brand del catalogo usa il catalogo', () => {
    const card = makeCard({ brandId: '100-montaditos', number: '3' });
    const plan = planImport(
      { customBrands: [], cards: [] },
      { customBrands: [customBrand('100-montaditos', 'Altro nome')], cards: [card], unreadable: 0 },
      NOW,
      newId,
    );
    expect(plan.toAdd).toEqual({ customBrands: [], cards: [card] });
  });

  it('due brand nuovi del file con lo stesso nome diventano uno solo', () => {
    const a = customBrand('custom-a', 'Gelateria Neve');
    const b = customBrand('custom-b', 'gelateria neve');
    const cards = [
      makeCard({ brandId: 'custom-a', number: '1' }),
      makeCard({ brandId: 'custom-b', number: '2' }),
    ];
    const plan = planImport(
      { customBrands: [], cards: [] },
      { customBrands: [a, b], cards, unreadable: 0 },
      NOW,
      newId,
    );
    expect(plan.toAdd.customBrands).toEqual([a]);
    expect(plan.toAdd.cards.map((c) => c.brandId)).toEqual(['custom-a', 'custom-a']);
  });

  it('a parità di nome il brand dell’utente vince sul catalogo', () => {
    const local = { customBrands: [customBrand('custom-mio', '100 Montaditos')], cards: [] };
    const card = makeCard({ brandId: 'custom-remoto', number: '1' });
    const plan = planImport(
      local,
      {
        customBrands: [customBrand('custom-remoto', '100 montaditos')],
        cards: [card],
        unreadable: 0,
      },
      NOW,
      newId,
    );
    expect(plan.toAdd.cards[0]!.brandId).toBe('custom-mio');
  });

  it('non abbina per nome i brand segnaposto', () => {
    const local = {
      customBrands: [placeholderBrand('vecchio-b')],
      cards: [makeCard({ brandId: 'vecchio-b', number: '123' })],
    };
    const card = makeCard({ brandId: 'vecchio-a', number: '123' });
    const plan = planImport(
      local,
      { customBrands: [placeholderBrand('vecchio-a')], cards: [card], unreadable: 0 },
      NOW,
      newId,
    );
    expect(plan).toMatchObject({ added: 1, skipped: 0 });
    expect(plan.toAdd.customBrands).toEqual([placeholderBrand('vecchio-a')]);
    expect(plan.toAdd.cards[0]!.brandId).toBe('vecchio-a');
  });
});
