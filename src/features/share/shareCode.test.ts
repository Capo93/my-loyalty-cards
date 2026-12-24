import { TEST_BRANDS } from '@/features/cards/testFixtures';

import { parseShareMessage, ShareCodeError, shareMessage, sharedCardData } from './shareCode';

const CATALOG = { id: '100-montaditos', name: '100 Montaditos', color: '#CE6F73' };
const CUSTOM = { id: 'custom-abc', name: 'Caffè Brunò', color: '#C48A5C' };

describe('shareMessage / parseShareMessage', () => {
  it('è leggibile e si rilegge anche con altro testo intorno (es. copiato da WhatsApp)', () => {
    const message = shareMessage(CATALOG, { number: '4006 3813', format: 'barcode' });
    expect(message).toContain('Ti condivido la mia carta 100 Montaditos.');
    expect(message).toContain('Codice: 4006 3813');
    const pasted = `[24/12/26, 10:15] Laura: ${message.replace(/\n/g, ' ')}\nfine`;
    expect(parseShareMessage(pasted)).toEqual({
      b: '100-montaditos',
      bn: '100 Montaditos',
      n: '4006 3813',
      f: 'barcode',
    });
  });

  it('per un brand creato dall’utente porta nome (anche accentato) e colore', () => {
    const message = shareMessage(CUSTOM, { number: 'AB-12', format: 'qr' });
    expect(parseShareMessage(message)).toEqual({
      b: 'custom-abc',
      bn: 'Caffè Brunò',
      bc: '#C48A5C',
      n: 'AB-12',
      f: 'qr',
    });
  });

  it.each([
    ['senza dati', 'ciao, ecco la carta', 'Nel testo non c’è una carta condivisa'],
    ['di una versione futura', 'lemiecarte:v9:abc', 'versione più recente'],
    ['con dati alterati', 'lemiecarte:v1:abc', 'incompleto o modificato'],
    [
      'con un codice non valido',
      shareMessage(CATALOG, { number: 'x', format: 'barcode' }).replace(/:v1:\S+/, (code) =>
        code.slice(0, -4),
      ),
      'incompleto o modificato',
    ],
  ])('rifiuta un messaggio %s', (_case, text, message) => {
    expect(() => parseShareMessage(text)).toThrow(ShareCodeError);
    expect(() => parseShareMessage(text)).toThrow(message);
  });
});

describe('sharedCardData', () => {
  const now = new Date('2026-12-24T10:00:00.000Z');

  it('per un brand del catalogo non aggiunge brand', () => {
    const data = sharedCardData(
      { b: '100-montaditos', bn: '100 Montaditos', n: '1', f: 'qr' },
      now,
      'id-1',
    );
    expect(data.customBrands).toEqual([]);
    expect(data.cards).toEqual([
      {
        id: 'id-1',
        brandId: '100-montaditos',
        alias: '',
        number: '1',
        format: 'qr',
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
      },
    ]);
  });

  it('ricostruisce il brand dell’utente con monogramma e colore del testo leggibile', () => {
    const brand = TEST_BRANDS[0]!;
    const data = sharedCardData(
      { b: brand.id, bn: brand.name, bc: brand.color, n: '1', f: 'barcode' },
      now,
      'x',
    );
    expect(data.customBrands).toEqual([
      expect.objectContaining({
        id: brand.id,
        name: brand.name,
        monogram: 'MV',
        color: brand.color,
      }),
    ]);
  });
});
