import { waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { TEST_BRANDS } from '../testFixtures';
import { makeCard, resetStore } from '../testUtils';
import {
  CARDS_BACKUP_KEY,
  CARDS_STORAGE_KEY,
  migrateCardsState,
  useCardsStore,
} from './useCardsStore';
import { useStorageStatus } from './useStorageStatus';

describe('useCardsStore', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    resetStore();
    useStorageStatus.setState({ status: 'ok', backupSaved: false });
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
    const brand = useCardsStore.getState().customBrands.find((b) => b.id === card.brandId);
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

  it('scarta solo i record non validi e conserva gli altri', async () => {
    const valid = makeCard({ brandId: 'cinema-lux' });
    const orphan = makeCard({ brandId: 'sconosciuto' });
    const badAlias = { ...makeCard({ brandId: 'cinema-lux' }), alias: 'x'.repeat(40) };
    const badBrand = {
      id: 'b',
      name: 'ßß',
      monogram: 'SSSS',
      color: '#000000',
      onColor: '#FFFFFF',
    };
    await AsyncStorage.setItem(
      CARDS_STORAGE_KEY,
      JSON.stringify({
        state: { brands: [TEST_BRANDS[6], badBrand], cards: [valid, orphan, badAlias] },
        version: 1,
      }),
    );
    await useCardsStore.persist.rehydrate();
    const state = useCardsStore.getState();
    // La carta del brand sconosciuto resta, con un brand segnaposto.
    expect(state.cards.map((c) => c.id)).toEqual([valid.id, orphan.id]);
    expect(state.customBrands.map((b) => b.id)).toEqual(['cinema-lux', 'sconosciuto']);
    expect(state.customBrands[1]?.name).toBe('Brand non disponibile');
    expect(useStorageStatus.getState().status).toBe('partial');
    await waitFor(() => expect(useStorageStatus.getState().backupSaved).toBe(true));
    const backup = await AsyncStorage.getItem(CARDS_BACKUP_KEY);
    expect(backup).toContain('SSSS');
    // Lo stato ripulito viene riscritto: al prossimo avvio non c'è più nulla da scartare.
    await waitFor(async () =>
      expect(await AsyncStorage.getItem(CARDS_STORAGE_KEY)).not.toContain('SSSS'),
    );
    useStorageStatus.setState({ status: 'ok' });
    await useCardsStore.persist.rehydrate();
    expect(useStorageStatus.getState().status).toBe('ok');
    expect(useCardsStore.getState().cards.map((c) => c.id)).toEqual([valid.id, orphan.id]);
  });

  it('con un blob illeggibile parte vuota, segnala l\u2019errore e conserva una copia', async () => {
    await AsyncStorage.setItem(CARDS_STORAGE_KEY, '{rotto');
    await useCardsStore.persist.rehydrate();
    expect(useStorageStatus.getState().status).toBe('failed');
    expect(useCardsStore.getState().cards).toEqual([]);
    await waitFor(() => expect(useStorageStatus.getState().backupSaved).toBe(true));
    expect(await AsyncStorage.getItem(CARDS_BACKUP_KEY)).toBe('{rotto');
    // Il dato originale non viene sovrascritto finché l'utente non salva.
    expect(await AsyncStorage.getItem(CARDS_STORAGE_KEY)).toBe('{rotto');
  });

  it('al primo avvio (storage vuoto) non segnala errori né crea backup', async () => {
    await useCardsStore.persist.rehydrate();
    expect(useStorageStatus.getState().status).toBe('ok');
    expect(await AsyncStorage.getItem(CARDS_BACKUP_KEY)).toBeNull();
  });

  it('non salva dati che non saprebbe rileggere', () => {
    const card = useCardsStore.getState().addCard({
      brand: { kind: 'new', name: 'ßß', swatchKey: 'rosa' },
      alias: '',
      number: '1234',
      format: 'barcode',
    });
    expect(useCardsStore.getState().customBrands.find((b) => b.id === card.brandId)?.monogram).toBe(
      'SS',
    );
    expect(() =>
      useCardsStore.getState().addCard({
        brand: { kind: 'existing', brandId: 'cinema-lux' },
        alias: 'x'.repeat(40),
        number: '1234',
        format: 'barcode',
      }),
    ).toThrow();
  });

  it('migra la versione 1: tiene i brand dell\u2019utente e quelli usati da una carta', () => {
    const custom = { ...TEST_BRANDS[0]!, id: 'custom-abc' };
    const card = makeCard({ brandId: 'cinema-lux' });
    const migrated = migrateCardsState({ brands: [...TEST_BRANDS, custom], cards: [card] }, 1) as {
      customBrands: { id: string }[];
    };
    expect(migrated.customBrands.map((b) => b.id)).toEqual(['cinema-lux', 'custom-abc']);
    expect(migrateCardsState({ customBrands: [], cards: [] }, 2)).toEqual({
      customBrands: [],
      cards: [],
    });
  });

  it('accetta carte dei brand del catalogo', () => {
    const card = useCardsStore.getState().addCard({
      brand: { kind: 'existing', brandId: 'esselunga' },
      alias: '',
      number: '1234',
      format: 'barcode',
    });
    expect(card.brandId).toBe('esselunga');
    expect(useCardsStore.getState().customBrands).toHaveLength(TEST_BRANDS.length);
  });

  it('un brand salvato con l\u2019id di un brand del catalogo cede il posto al catalogo', async () => {
    const card = makeCard({ brandId: 'esselunga' });
    const shadow = { ...TEST_BRANDS[0]!, id: 'esselunga', name: 'Finto' };
    await AsyncStorage.setItem(
      CARDS_STORAGE_KEY,
      JSON.stringify({ state: { customBrands: [shadow], cards: [card] }, version: 2 }),
    );
    await useCardsStore.persist.rehydrate();
    expect(useCardsStore.getState().customBrands).toEqual([]);
    expect(useCardsStore.getState().cards.map((c) => c.id)).toEqual([card.id]);
  });

  it('registra updatedAt alle modifiche e un tombstone alle eliminazioni (per la sync)', () => {
    const card = makeCard({ brandId: 'cinema-lux' });
    resetStore([card]);
    useCardsStore.getState().updateCard(card.id, { alias: 'Ufficio' });
    expect(useCardsStore.getState().cards[0]?.updatedAt).toEqual(expect.any(String));
    useCardsStore.getState().deleteCard(card.id);
    expect(useCardsStore.getState().deletedCards[card.id]).toEqual(expect.any(String));
  });
});
