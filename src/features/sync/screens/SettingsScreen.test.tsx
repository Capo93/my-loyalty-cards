import { fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';

import { TEST_ROUTES } from '@/features/cards/testRoutes';
import { resetStore } from '@/features/cards/testUtils';

import { useSyncStore } from '../store/useSyncStore';
import { syncController } from '../syncController';
import { SettingsScreen } from './SettingsScreen';

jest.mock('@/services/cloudFile', () => ({ cloudFile: {} }));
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

beforeEach(() => {
  resetStore();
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
});
