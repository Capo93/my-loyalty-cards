import AsyncStorage from '@react-native-async-storage/async-storage';

import { SAMPLE_BRANDS } from '../catalog';
import { makeCard, resetStore } from '../testUtils';
import { CARDS_STORAGE_KEY, useCardsStore } from './useCardsStore';

describe('useCardsStore', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    resetStore();
  });

  it('aggiunge una carta a un brand esistente', () => {
    const card = useCardsStore.getState().addCard({
      brand: { kind: 'existing', brandId: 'mercato-verde' },
      alias: '  Personale ',
      number: ' 4006381333931 ',
      format: 'barcode',
    });
    expect(card).toMatchObject({
      brandId: 'mercato-verde',
      alias: 'Personale',
      number: '4006381333931',
    });
    expect(useCardsStore.getState().cards).toHaveLength(1);
  });

  it('crea il brand nuovo solo al salvataggio', () => {
    const card = useCardsStore.getState().addCard({
      brand: { kind: 'new', name: 'Bottega Rosa', swatchKey: 'rosa' },
      alias: '',
      number: '123456',
      format: 'qr',
    });
    const brand = useCardsStore.getState().brands.find((b) => b.id === card.brandId);
    expect(brand).toMatchObject({
      name: 'Bottega Rosa',
      monogram: 'BR',
      color: '#EE8778',
      onColor: '#4A1209',
    });
  });

  it('rifiuta un brand inesistente', () => {
    expect(() =>
      useCardsStore.getState().addCard({
        brand: { kind: 'existing', brandId: 'nope' },
        alias: '',
        number: '1234',
        format: 'barcode',
      }),
    ).toThrow();
  });

  it('modifica ed elimina', () => {
    const card = makeCard({ brandId: 'cinema-lux' });
    resetStore([card]);
    useCardsStore.getState().updateCard(card.id, { alias: ' Ufficio ', format: 'qr' });
    expect(useCardsStore.getState().cards[0]).toMatchObject({
      alias: 'Ufficio',
      format: 'qr',
      number: card.number,
    });
    useCardsStore.getState().deleteCard(card.id);
    expect(useCardsStore.getState().cards).toHaveLength(0);
  });

  it('valida i dati persistiti e scarta quelli corrotti', async () => {
    const valid = makeCard({ brandId: 'cinema-lux' });
    const orphan = makeCard({ brandId: 'sconosciuto' });
    await AsyncStorage.setItem(
      CARDS_STORAGE_KEY,
      JSON.stringify({ state: { brands: [SAMPLE_BRANDS[6]], cards: [valid, orphan] }, version: 1 }),
    );
    await useCardsStore.persist.rehydrate();
    const state = useCardsStore.getState();
    expect(state.cards.map((c) => c.id)).toEqual([valid.id]);
    expect(state.brands).toHaveLength(SAMPLE_BRANDS.length);

    await AsyncStorage.setItem(
      CARDS_STORAGE_KEY,
      JSON.stringify({ state: { cards: 'rotto' }, version: 1 }),
    );
    resetStore();
    await useCardsStore.persist.rehydrate();
    expect(useCardsStore.getState().cards).toEqual([]);
  });
});
