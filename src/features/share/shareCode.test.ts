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
      bc: '#CE6F73',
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

  it('si rilegge anche se un’app spezza la riga dei dati andando a capo', () => {
    const message = shareMessage(CUSTOM, { number: '4006381333921234', format: 'barcode' });
    const wrapped = message.replace(/(lemiecarte:v1:\S{20})(\S{20})/, '$1\n$2 ');
    expect(wrapped).not.toBe(message);
    expect(parseShareMessage(wrapped)).toMatchObject({ n: '4006381333921234' });
  });

  const encode = (payload: unknown) =>
    `lemiecarte:v1:${Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url')}.`;
  const valid = { b: 'coop', bn: 'Coop', bc: '#E30613', n: '123', f: 'barcode' };

  it.each([
    ['senza dati', 'ciao, ecco la carta', 'Nel testo non c’è una carta condivisa'],
    ['di una versione futura', 'lemiecarte:v9:abc.', 'versione più recente'],
    ['troncato', 'lemiecarte:v1:abc', 'incompleto o modificato'],
    ['con un formato sconosciuto', encode({ ...valid, f: 'pdf' }), 'incompleto o modificato'],
    ['con un codice non ASCII', encode({ ...valid, n: 'cód€' }), 'incompleto o modificato'],
    [
      'con un codice troppo lungo',
      encode({ ...valid, n: '1'.repeat(257) }),
      'incompleto o modificato',
    ],
    [
      'con un nome di brand troppo lungo',
      encode({ ...valid, bn: 'x'.repeat(41) }),
      'incompleto o modificato',
    ],
    ['con un colore non valido', encode({ ...valid, bc: 'red' }), 'incompleto o modificato'],
    ['senza brand', encode({ ...valid, b: '' }), 'incompleto o modificato'],
  ])('rifiuta un messaggio %s', (_case, text, message) => {
    expect(() => parseShareMessage(text)).toThrow(ShareCodeError);
    expect(() => parseShareMessage(text)).toThrow(message);
  });

  it('accetta i dati ben formati scritti a mano', () => {
    expect(parseShareMessage(encode(valid))).toEqual(valid);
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
