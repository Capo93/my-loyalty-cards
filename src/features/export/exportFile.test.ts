import { makeCard } from '@/features/cards/testUtils';
import { TEST_BRANDS } from '@/features/cards/testFixtures';
import { parseSnapshot, SNAPSHOT_SCHEMA_VERSION } from '@/features/sync/snapshot';

import { exportFileName, serializeExport } from './exportFile';

describe('exportFileName', () => {
  it('include data e ora locali fino ai secondi, senza due punti', () => {
    expect(exportFileName(new Date(2026, 11, 4, 9, 3, 7))).toBe(
      'le-mie-carte-2026-12-04-090307.json',
    );
  });
});

describe('serializeExport', () => {
  it('produce un file che il parser del sync rilegge, senza carte eliminate', () => {
    const now = new Date('2026-12-24T09:23:30.000Z');
    const cards = [makeCard({ brandId: TEST_BRANDS[0]!.id }), makeCard({ brandId: 'coop' })];
    const text = serializeExport({ customBrands: [...TEST_BRANDS], cards }, now);

    const raw = JSON.parse(text) as Record<string, unknown>;
    expect(raw).not.toHaveProperty('deletedCards');
    const parsed = parseSnapshot(text);
    expect(parsed).toMatchObject({
      unreadable: 0,
      schemaVersion: SNAPSHOT_SCHEMA_VERSION,
      updatedAt: now.toISOString(),
      deletedCards: {},
    });
    expect(parsed.cards.map((c) => c.id)).toEqual(cards.map((c) => c.id));
    expect(parsed.customBrands).toHaveLength(TEST_BRANDS.length);
  });
});
