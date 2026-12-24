import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import { Dimensions } from 'react-native';

import { parseShareMessage } from '@/features/share/shareCode';
import { confirm } from '@/services/confirm';
import { shareText } from '@/services/shareText';

import { useCardsStore } from '../store/useCardsStore';
import { makeCard, resetStore } from '../testUtils';
import { TEST_ROUTES } from '../testRoutes';

jest.mock('@/services/confirm', () => ({ confirm: jest.fn() }));
jest.mock('@/services/shareText', () => ({ shareText: jest.fn(() => Promise.resolve('shared')) }));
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

  it('con una sola carta offre la scorciatoia per un’altra carta dello stesso brand', async () => {
    const card = makeCard({ brandId: 'cinema-lux' });
    resetStore([card]);
    await renderRouter(TEST_ROUTES, { initialUrl: `/card/${card.id}` });
    await fireEvent.press(screen.getByRole('button', { name: /Aggiungi un'altra carta/ }));
    expect(await screen.findByText('2ª carta di questo brand')).toBeOnTheScreen();
    expect(screen.queryByLabelText('Cerca brand')).toBeNull();
  });

  it('con più carte la scorciatoia non compare', async () => {
    const first = makeCard({ brandId: 'mercato-verde' });
    resetStore([first, makeCard({ brandId: 'mercato-verde' })]);
    await renderRouter(TEST_ROUTES, { initialUrl: `/card/${first.id}` });
    expect(screen.queryByRole('button', { name: /Aggiungi un'altra carta/ })).toBeNull();
  });

  it('mostra i puntini quando il brand ha più carte', async () => {
    const first = makeCard({ brandId: 'mercato-verde' });
    resetStore([first, makeCard({ brandId: 'mercato-verde' })]);
    await renderRouter(TEST_ROUTES, { initialUrl: `/card/${first.id}` });
    expect(screen.getByLabelText('Carta 1 di 2. Scorri per le altre carte')).toBeOnTheScreen();
  });

  it('dopo lo scorrimento Elimina agisce sulla carta visibile e la pagina resta coerente', async () => {
    const [a, b, c] = [
      makeCard({ brandId: 'mercato-verde', alias: 'A' }),
      makeCard({ brandId: 'mercato-verde', alias: 'B' }),
      makeCard({ brandId: 'mercato-verde', alias: 'C' }),
    ];
    resetStore([a, b, c]);
    mockConfirm.mockResolvedValue(true);
    await renderRouter(TEST_ROUTES, { initialUrl: `/card/${a.id}` });
    const list = screen.getByTestId('card-pager');
    const width = Dimensions.get('window').width;
    await fireEvent.scroll(list, { nativeEvent: { contentOffset: { x: width, y: 0 } } });
    expect(screen.getByLabelText('Carta 2 di 3. Scorri per le altre carte')).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Elimina' }));
    await waitFor(() =>
      expect(useCardsStore.getState().cards.map((x) => x.alias)).toEqual(['A', 'C']),
    );
    expect(mockConfirm).toHaveBeenCalledWith(
      expect.objectContaining({ message: expect.stringContaining('B') }),
    );
    expect(
      await screen.findByLabelText('Carta 2 di 2. Scorri per le altre carte'),
    ).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Elimina' }));
    await waitFor(() => expect(useCardsStore.getState().cards.map((x) => x.alias)).toEqual(['A']));
    await waitFor(() => expect(screen.queryByLabelText(/Scorri per le altre carte/)).toBeNull());
    expect(screen.getByText('A')).toBeOnTheScreen();
  });

  it('Condividi invia un messaggio con i dati della carta, senza alias', async () => {
    const card = makeCard({ brandId: 'cinema-lux', alias: 'Personale', number: '4006 3813' });
    resetStore([card]);
    await renderRouter(TEST_ROUTES, { initialUrl: `/card/${card.id}` });
    await fireEvent.press(screen.getByRole('button', { name: 'Condividi' }));

    const [message, title] = jest.mocked(shareText).mock.calls[0]!;
    expect(message).toContain('Codice: 4006 3813');
    expect(message).not.toContain('Personale');
    expect(parseShareMessage(message)).toMatchObject({ b: 'cinema-lux', n: '4006 3813' });
    expect(title).toMatch(/^Carta /);
  });

  it('sul web senza condivisione avvisa che il messaggio è stato copiato', async () => {
    jest.mocked(shareText).mockResolvedValueOnce('copied');
    const card = makeCard({ brandId: 'cinema-lux' });
    resetStore([card]);
    await renderRouter(TEST_ROUTES, { initialUrl: `/card/${card.id}` });
    await fireEvent.press(screen.getByRole('button', { name: 'Condividi' }));
    expect(await screen.findByText(/Messaggio copiato/)).toBeOnTheScreen();
  });

  it('se la condivisione non riesce lo dice', async () => {
    jest.mocked(shareText).mockRejectedValueOnce(new Error('rotto'));
    const card = makeCard({ brandId: 'cinema-lux' });
    resetStore([card]);
    await renderRouter(TEST_ROUTES, { initialUrl: `/card/${card.id}` });
    await fireEvent.press(screen.getByRole('button', { name: 'Condividi' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Non è stato possibile condividere la carta. Riprova.',
    );
  });
});
