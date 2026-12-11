import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';

import { confirm } from '@/services/confirm';

import { useCardsStore } from '../store/useCardsStore';
import { makeCard, resetStore } from '../testUtils';
import { TEST_ROUTES } from '../testRoutes';

jest.mock('@/services/confirm', () => ({ confirm: jest.fn() }));
const mockConfirm = jest.mocked(confirm);

describe('Carta in sovraimpressione', () => {
  beforeEach(() => mockConfirm.mockReset());

  it('Elimina chiede conferma; annullando la carta resta', async () => {
    const card = makeCard({ brandId: 'cinema-lux' });
    resetStore([card]);
    mockConfirm.mockResolvedValue(false);
    await renderRouter(TEST_ROUTES, { initialUrl: `/card/${card.id}` });
    await fireEvent.press(screen.getByRole('button', { name: 'Elimina' }));
    await waitFor(() => expect(mockConfirm).toHaveBeenCalled());
    expect(useCardsStore.getState().cards).toHaveLength(1);
  });

  it('eliminando l’unica carta del brand si torna alla Home', async () => {
    const card = makeCard({ brandId: 'cinema-lux' });
    resetStore([card]);
    mockConfirm.mockResolvedValue(true);
    await renderRouter(TEST_ROUTES, { initialUrl: `/card/${card.id}` });
    await fireEvent.press(screen.getByRole('button', { name: 'Elimina' }));
    expect(await screen.findByText('Nessuna carta salvata')).toBeOnTheScreen();
    expect(useCardsStore.getState().cards).toHaveLength(0);
  });

  it('Modifica aggiorna alias e formato', async () => {
    const card = makeCard({ brandId: 'cinema-lux', alias: 'Io' });
    resetStore([card]);
    await renderRouter(TEST_ROUTES, { initialUrl: `/card/${card.id}` });
    await fireEvent.press(screen.getByRole('button', { name: 'Modifica' }));
    await fireEvent.changeText(await screen.findByLabelText('Alias (facoltativo)'), 'Ufficio');
    await fireEvent.press(screen.getByRole('radio', { name: 'QR code' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Salva modifiche' }));
    await waitFor(() =>
      expect(useCardsStore.getState().cards[0]).toMatchObject({ alias: 'Ufficio', format: 'qr' }),
    );
  });

  it('mostra i puntini quando il brand ha più carte', async () => {
    const first = makeCard({ brandId: 'mercato-verde' });
    resetStore([first, makeCard({ brandId: 'mercato-verde' })]);
    await renderRouter(TEST_ROUTES, { initialUrl: `/card/${first.id}` });
    expect(screen.getByLabelText('Carta 1 di 2. Scorri per le altre carte')).toBeOnTheScreen();
  });
});
