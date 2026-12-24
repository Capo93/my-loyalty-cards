import { TEST_BRANDS } from '@/features/cards/testFixtures';
import { makeCard } from '@/features/cards/testUtils';
import type { Brand } from '@/features/cards/types';
import { SNAPSHOT_SCHEMA_VERSION } from '@/features/sync/snapshot';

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

    expect(plan).toMatchObject({ added: 2, skipped: 1, unreadable: 2 });
    expect(plan.toAdd.cards).toEqual([
      { ...otherBrand, id: 'nuovo-1', updatedAt: NOW.toISOString() },
      { ...otherCode, id: 'nuovo-2', updatedAt: NOW.toISOString() },
    ]);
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
    expect(plan).toMatchObject({ added: 1, skipped: 1 });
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
});
