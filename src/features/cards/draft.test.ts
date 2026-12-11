import { SAMPLE_BRANDS } from './catalog';
import { draftToParams, parseDraftParams, resolveDraftBrand } from './draft';

describe('draft', () => {
  it('andata e ritorno per un brand esistente', () => {
    const draft = { choice: { kind: 'existing' as const, brandId: 'cinema-lux' }, alias: 'Io' };
    expect(parseDraftParams(draftToParams(draft))).toEqual(draft);
  });

  it('andata e ritorno per un brand nuovo', () => {
    const draft = {
      choice: { kind: 'new' as const, name: 'Bottega Rosa', swatchKey: 'rosa' },
      alias: '',
    };
    expect(parseDraftParams(draftToParams(draft))).toEqual(draft);
  });

  it('rifiuta parametri incompleti o non validi', () => {
    expect(parseDraftParams({})).toBeNull();
    expect(parseDraftParams({ brandName: 'X', swatch: 'viola' })).toBeNull();
    expect(parseDraftParams({ brandId: 'cinema-lux', alias: 'x'.repeat(40) })).toBeNull();
  });

  it('risolve il brand da mostrare', () => {
    expect(
      resolveDraftBrand({ kind: 'existing', brandId: 'cinema-lux' }, SAMPLE_BRANDS)?.name,
    ).toBe('Cinema Lux');
    expect(
      resolveDraftBrand({ kind: 'new', name: 'Bottega Rosa', swatchKey: 'rosa' }, SAMPLE_BRANDS),
    ).toMatchObject({
      monogram: 'BR',
      color: '#EE8778',
    });
  });
});
