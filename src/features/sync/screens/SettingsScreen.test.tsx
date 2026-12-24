import { fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';

import { TEST_ROUTES } from '@/features/cards/testRoutes';
import { TEST_BRANDS } from '@/features/cards/testFixtures';
import { makeCard, resetStore } from '@/features/cards/testUtils';
import { shareTextFile, ShareUnavailableError } from '@/services/shareFile';

import { useSyncStore } from '../store/useSyncStore';
import { syncController } from '../syncController';
import { SettingsScreen } from './SettingsScreen';

jest.mock('@/services/cloudFile', () => ({ cloudFile: {} }));
jest.mock('@/services/shareFile', () => ({
  shareTextFile: jest.fn(() => Promise.resolve()),
  ShareUnavailableError: class ShareUnavailableError extends Error {},
}));
jest.mock('@/services/cloudAccount', () => ({
  CLOUD_PROVIDER_LABEL: 'iCloud',
  NEEDS_ACCOUNT_LINK: false,
  MissingScopeError: class MissingScopeError extends Error {},
}));
jest.mock('../syncController', () => ({
  syncController: {
    enable: jest.fn(() => Promise.resolve(true)),
    disable: jest.fn(() => Promise.resolve()),
    sync: jest.fn(() => Promise.resolve()),
    deleteCloudData: jest.fn(() => Promise.resolve(true)),
  },
}));

const routes = { ...TEST_ROUTES, settings: SettingsScreen };

const mockShare = jest.mocked(shareTextFile);

beforeEach(() => {
  resetStore();
  mockShare.mockClear();
  useSyncStore.setState({ enabled: false, lastSyncAt: null, status: 'idle', message: null });
});

describe('SettingsScreen', () => {
  it('si apre dalla Home e attiva la sincronizzazione', async () => {
    await renderRouter(routes, { initialUrl: '/' });
    await fireEvent.press(screen.getByRole('button', { name: 'Impostazioni e sincronizzazione' }));
    expect(await screen.findByText('Impostazioni')).toBeOnTheScreen();
    expect(screen.getByText(/Disattivata/)).toBeOnTheScreen();
    await fireEvent(screen.getByLabelText('Sincronizza con iCloud'), 'valueChange', true);
    expect(syncController.enable).toHaveBeenCalled();
  });

  it('mostra l’ultima sincronizzazione e gli errori', async () => {
    useSyncStore.setState({ enabled: true, status: 'ok', lastSyncAt: '2026-12-13T10:00:00.000Z' });
    await renderRouter(routes, { initialUrl: '/settings' });
    expect(screen.getByText(/Ultima sincronizzazione: 13 dic 2026/)).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Sincronizza ora' }));
    expect(syncController.sync).toHaveBeenCalled();

    useSyncStore.setState({ status: 'offline', message: 'Cloud non raggiungibile' });
    expect(await screen.findByRole('alert')).toHaveTextContent('Cloud non raggiungibile');
  });

  it('esporta le carte in un file JSON con data e ora nel nome', async () => {
    const card = makeCard({ brandId: TEST_BRANDS[0]!.id });
    resetStore([card]);
    await renderRouter(routes, { initialUrl: '/settings' });
    expect(screen.getByText(/la tua carta/)).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Esporta carte' }));

    expect(mockShare).toHaveBeenCalledTimes(1);
    const file = mockShare.mock.calls[0]![0];
    expect(file.name).toMatch(/^le-mie-carte-\d{4}-\d{2}-\d{2}-\d{6}\.json$/);
    expect(file.mimeType).toBe('application/json');
    const content = JSON.parse(file.content) as { cards: { id: string }[] };
    expect(content.cards.map((c) => c.id)).toEqual([card.id]);
  });

  it('senza carte il bottone di export è disattivato', async () => {
    await renderRouter(routes, { initialUrl: '/settings' });
    expect(screen.getByText('Non ci sono ancora carte da esportare.')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Esporta carte' })).toBeDisabled();
  });

  it('mostra un messaggio se l’export non riesce', async () => {
    resetStore([makeCard({ brandId: TEST_BRANDS[0]!.id })]);
    mockShare.mockRejectedValueOnce(new Error('disco pieno'));
    await renderRouter(routes, { initialUrl: '/settings' });
    await fireEvent.press(screen.getByRole('button', { name: 'Esporta carte' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Non è stato possibile esportare le carte. Riprova.',
    );
  });

  it('spiega se la condivisione dei file non è disponibile', async () => {
    resetStore([makeCard({ brandId: TEST_BRANDS[0]!.id })]);
    mockShare.mockRejectedValueOnce(new ShareUnavailableError());
    await renderRouter(routes, { initialUrl: '/settings' });
    await fireEvent.press(screen.getByRole('button', { name: 'Esporta carte' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'La condivisione dei file non è disponibile su questo dispositivo.',
    );
  });
});
