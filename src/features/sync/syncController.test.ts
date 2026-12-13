import { act } from '@testing-library/react-native';

import { useCardsStore } from '@/features/cards/store/useCardsStore';
import { makeCard, resetStore } from '@/features/cards/testUtils';

import { CloudSyncService } from './CloudSyncService';
import { useSyncStore } from './store/useSyncStore';
import { createSyncController, type SyncAccount } from './syncController';
import { createMemoryCloud } from './testUtils';

// I servizi reali caricano moduli nativi: qui si usa un cloud in memoria.
jest.mock('@/services/cloudFile', () => ({ cloudFile: {} }));
jest.mock('@/services/cloudAccount', () => ({ NEEDS_ACCOUNT_LINK: false }));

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
});
