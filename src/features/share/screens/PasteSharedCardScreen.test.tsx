import { fireEvent, screen } from '@testing-library/react-native';
import * as Clipboard from 'expo-clipboard';
import { renderRouter } from 'expo-router/testing-library';

import { useCardsStore } from '@/features/cards/store/useCardsStore';
import { TEST_BRANDS } from '@/features/cards/testFixtures';
import { TEST_ROUTES } from '@/features/cards/testRoutes';
import { makeCard, resetStore } from '@/features/cards/testUtils';

import { shareMessage } from '../shareCode';

jest.mock('expo-clipboard', () => ({ getStringAsync: jest.fn(), hasStringAsync: jest.fn() }));

const mockClipboard = jest.mocked(Clipboard.getStringAsync);
const mockHasString = jest.mocked(Clipboard.hasStringAsync);
const BRAND = TEST_BRANDS[0]!;
const message = (number: string) => shareMessage(BRAND, { number, format: 'barcode' });

beforeEach(() => {
  resetStore();
  mockClipboard.mockReset();
  mockHasString.mockReset().mockResolvedValue(true);
});

describe('Incolla carta condivisa', () => {
  it('dal passo 1 si incolla il messaggio e si aggiunge la carta', async () => {
    mockClipboard.mockResolvedValueOnce(`[10:15] Laura: ${message('4006 3813')}`);
    await renderRouter(TEST_ROUTES, { initialUrl: '/add' });
    await fireEvent.press(screen.getByRole('button', { name: 'Incolla carta condivisa' }));
    expect(
      await screen.findByText('Copia tutto il messaggio che hai ricevuto e incollalo qui.'),
    ).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Incolla' }));
    expect(
      await screen.findByLabelText(`Anteprima carta ${BRAND.name}, 4006 3813`),
    ).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Aggiungi carta' }));

    expect(useCardsStore.getState().cards).toEqual([
      expect.objectContaining({
        brandId: BRAND.id,
        number: '4006 3813',
        format: 'barcode',
        alias: '',
      }),
    ]);
  });

  it('non aggiunge una carta già presente (spazi ignorati) e lo dice', async () => {
    resetStore([makeCard({ brandId: BRAND.id, number: '40063813' })]);
    await renderRouter(TEST_ROUTES, { initialUrl: '/add/paste' });
    await fireEvent.changeText(screen.getByLabelText('Messaggio'), message('4006 3813'));
    expect(screen.getByRole('alert')).toHaveTextContent(`Hai già questa carta di ${BRAND.name}.`);
    expect(screen.getByRole('button', { name: 'Aggiungi carta' })).toBeDisabled();
  });

  it('spiega se il testo non contiene una carta', async () => {
    await renderRouter(TEST_ROUTES, { initialUrl: '/add/paste' });
    await fireEvent.changeText(screen.getByLabelText('Messaggio'), 'ciao!');
    expect(screen.getByRole('alert')).toHaveTextContent(/Nel testo non c’è una carta condivisa/);
    expect(screen.getByRole('button', { name: 'Aggiungi carta' })).toBeDisabled();
  });

  it('avvisa se gli appunti sono vuoti', async () => {
    mockHasString.mockResolvedValueOnce(false);
    await renderRouter(TEST_ROUTES, { initialUrl: '/add/paste' });
    await fireEvent.press(screen.getByRole('button', { name: 'Incolla' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/Gli appunti sono vuoti/);
  });

  it('un brand creato a mano da chi condivide si ritrova per nome', async () => {
    const mine = { ...BRAND, id: 'custom-mio', name: 'Palestra Centro' };
    useCardsStore.setState({ customBrands: [mine], cards: [] });
    const text = shareMessage(
      { id: 'custom-altrui', name: 'palestra centro', color: '#123456' },
      { number: '42', format: 'qr' },
    );
    await renderRouter(TEST_ROUTES, { initialUrl: '/add/paste' });
    await fireEvent.changeText(screen.getByLabelText('Messaggio'), text);
    await fireEvent.press(screen.getByRole('button', { name: 'Aggiungi carta' }));
    const state = useCardsStore.getState();
    expect(state.customBrands).toEqual([mine]);
    expect(state.cards).toEqual([expect.objectContaining({ brandId: 'custom-mio', number: '42' })]);
  });

  it('se l’incolla non è consentito (iOS) lo dice, e l’errore sparisce incollando a mano', async () => {
    mockClipboard.mockResolvedValueOnce('');
    await renderRouter(TEST_ROUTES, { initialUrl: '/add/paste' });
    await fireEvent.press(screen.getByRole('button', { name: 'Incolla' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/Incolla non consentito/);

    await fireEvent.changeText(screen.getByLabelText('Messaggio'), message('555'));
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByRole('button', { name: 'Aggiungi carta' })).toBeEnabled();
  });

  it('se la carta c’è già, l’anteprima usa il brand salvato da chi riceve', async () => {
    const mine = { ...BRAND, id: 'custom-mio', name: 'Palestra Centro' };
    useCardsStore.setState({
      customBrands: [mine],
      cards: [makeCard({ brandId: 'custom-mio', number: '42' })],
    });
    const text = shareMessage(
      { id: 'custom-altrui', name: 'palestra centro', color: '#123456' },
      { number: '42', format: 'qr' },
    );
    await renderRouter(TEST_ROUTES, { initialUrl: '/add/paste' });
    await fireEvent.changeText(screen.getByLabelText('Messaggio'), text);
    expect(screen.getByRole('alert')).toHaveTextContent('Hai già questa carta di Palestra Centro.');
  });
});
