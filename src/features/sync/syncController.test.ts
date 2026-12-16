import { act } from '@testing-library/react-native';

import { useCardsStore } from '@/features/cards/store/useCardsStore';
import { makeCard, resetStore } from '@/features/cards/testUtils';

import { CloudSyncService } from './CloudSyncService';
import { useSyncStore } from './store/useSyncStore';
import { createSyncController, type SyncAccount } from './syncController';
import { createMemoryCloud } from './testUtils';

// I servizi reali caricano moduli nativi: qui si usa un cloud in memoria.
jest.mock('@/services/cloudFile', () => ({ cloudFile: {} }));
jest.mock('@/services/cloudAccount', () => ({
  NEEDS_ACCOUNT_LINK: false,
  MissingScopeError: class MissingScopeError extends Error {},
}));

function setup(account: Partial<SyncAccount> = {}) {
  const cloud = createMemoryCloud();
  const controller = createSyncController(cloud.file, {
    connect: jest.fn(() => Promise.resolve(true)),
    restore: jest.fn(() => Promise.resolve(true)),
    disconnect: jest.fn(() => Promise.resolve()),
    ...account,
  });
  return { cloud, controller };
}

beforeEach(() => {
  resetStore();
  useSyncStore.setState({ enabled: false, lastSyncAt: null, status: 'idle', message: null });
});

describe('syncController', () => {
  it('attivando la sync ripristina le carte dal cloud (reinstallazione)', async () => {
    const { cloud, controller } = setup();
    const card = makeCard({ brandId: 'esselunga' });
    await new CloudSyncService(cloud.file).save({
      customBrands: [],
      cards: [card],
      deletedCards: {},
    });

    expect(await controller.enable()).toBe(true);
    expect(useCardsStore.getState().cards).toEqual([card]);
    expect(useSyncStore.getState()).toMatchObject({ enabled: true, status: 'ok' });
    expect(useSyncStore.getState().lastSyncAt).not.toBeNull();
  });

  it('se l’utente annulla il login la sync resta spenta', async () => {
    const { controller } = setup({ connect: () => Promise.resolve(false) });
    expect(await controller.enable()).toBe(false);
    expect(useSyncStore.getState().enabled).toBe(false);
  });

  it('senza cloud o senza account l’app resta utilizzabile in locale', async () => {
    const { cloud, controller } = setup();
    cloud.available = false;
    const card = makeCard({ brandId: 'esselunga' });
    resetStore([card]);
    await controller.enable();
    expect(useSyncStore.getState()).toMatchObject({ status: 'offline' });
    expect(useCardsStore.getState().cards).toEqual([card]);

    const noAccount = setup({ restore: () => Promise.resolve(false) });
    await noAccount.controller.sync();
    expect(useSyncStore.getState().message).toMatch('Account non collegato');
  });

  it('dopo una modifica locale sincronizza, una volta sola per più modifiche ravvicinate', async () => {
    jest.useFakeTimers();
    try {
      const { cloud, controller } = setup();
      await controller.enable();
      const writes = cloud.writes;
      const stop = controller.watchLocalChanges(1000);
      useCardsStore.getState().addCard({
        brand: { kind: 'existing', brandId: 'esselunga' },
        alias: '',
        number: '1234',
        format: 'qr',
      });
      const id = useCardsStore.getState().cards[0]!.id;
      useCardsStore.getState().deleteCard(id);
      await act(async () => {
        await jest.advanceTimersByTimeAsync(1000);
      });
      stop();
      expect(cloud.writes).toBe(writes + 1);
      expect(JSON.parse(cloud.content!).deletedCards).toHaveProperty(id);
    } finally {
      jest.useRealTimers();
    }
  });

  it('“Elimina dati dal cloud” rimuove il file, spegne la sync e lascia le carte locali', async () => {
    const { cloud, controller } = setup();
    resetStore([makeCard({ brandId: 'esselunga' })]);
    await controller.enable();
    expect(cloud.content).not.toBeNull();
    expect(await controller.deleteCloudData()).toBe(true);
    expect(cloud.content).toBeNull();
    expect(useSyncStore.getState()).toMatchObject({ enabled: false, lastSyncAt: null });
    expect(useCardsStore.getState().cards).toHaveLength(1);
  });

  it('un file nel cloud illeggibile mostra l’errore e non viene sovrascritto', async () => {
    const { cloud, controller } = setup();
    cloud.content = '{rotto';
    await controller.enable();
    expect(useSyncStore.getState()).toMatchObject({ status: 'error' });
    expect(useSyncStore.getState().message).toMatch('non è leggibile');
    expect(cloud.content).toBe('{rotto');
  });

  it('non perde le modifiche fatte mentre la sync è in corso', async () => {
    const { cloud, controller } = setup();
    const kept = makeCard({ brandId: 'esselunga' });
    const removed = makeCard({ brandId: 'esselunga' });
    resetStore([kept, removed]);
    await controller.enable();

    // La prossima lettura dal cloud resta in attesa finché non la si sblocca.
    let release!: () => void;
    const gate = new Promise<void>((resolve) => (release = resolve));
    const read = cloud.file.read;
    cloud.file.read = async () => {
      await gate;
      return read();
    };
    const running = controller.sync();
    useCardsStore.getState().deleteCard(removed.id);
    useCardsStore.getState().updateCard(kept.id, { alias: 'Nuovo' });
    release();
    await running;
    cloud.file.read = read;
    // La sync accodata porta nel cloud le modifiche fatte nel frattempo.
    await controller.sync();

    expect(useCardsStore.getState().cards.map((c) => [c.id, c.alias])).toEqual([
      [kept.id, 'Nuovo'],
    ]);
    const remote = JSON.parse(cloud.content!) as {
      cards: { alias: string }[];
      deletedCards: object;
    };
    expect(remote.cards.map((c) => c.alias)).toEqual(['Nuovo']);
    expect(remote.deletedCards).toHaveProperty(removed.id);
  });

  it('“Elimina dati dal cloud” non viene annullata da una sync accodata', async () => {
    const { cloud, controller } = setup();
    resetStore([makeCard({ brandId: 'esselunga' })]);
    await controller.enable();
    const first = controller.sync();
    void controller.sync(); // accodata durante la prima
    expect(await controller.deleteCloudData()).toBe(true);
    await first;
    expect(cloud.content).toBeNull();
    expect(useSyncStore.getState().enabled).toBe(false);
  });

  it('se il collegamento dell’account fallisce mostra il motivo', async () => {
    const { controller } = setup({ connect: () => Promise.reject(new Error('play services')) });
    expect(await controller.enable()).toBe(false);
    expect(useSyncStore.getState()).toMatchObject({ enabled: false, status: 'error' });
    expect(useSyncStore.getState().message).toMatch('collegare l’account');
  });

  it('non riscrive un cloud con dati di una versione più recente dell’app', async () => {
    const { cloud, controller } = setup();
    const future = { ...makeCard({ brandId: 'esselunga' }), format: 'nfc' };
    const text = JSON.stringify({
      schemaVersion: 1,
      updatedAt: '2026-12-13T10:00:00.000Z',
      customBrands: [],
      cards: [future],
      deletedCards: {},
    });
    cloud.content = text;
    resetStore([makeCard({ brandId: 'esselunga' })]);
    await controller.enable();
    expect(cloud.content).toBe(text);
    expect(useSyncStore.getState().message).toMatch('versione più recente');
  });
});
