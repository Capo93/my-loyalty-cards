import { fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';

import { useCardsStore } from '../store/useCardsStore';
import { makeCard, resetStore } from '../testUtils';
import { TEST_ROUTES } from '../testRoutes';

describe('Flusso di aggiunta a mano', () => {
  it('passo 1 → 2b → salva e torna alla Home', async () => {
    resetStore();
    await renderRouter(TEST_ROUTES, { initialUrl: '/add' });

    // Senza brand non si prosegue.
    await fireEvent.press(screen.getByRole('button', { name: 'A mano' }));
    expect(screen.getByText('Scegli un brand oppure creane uno nuovo.')).toBeOnTheScreen();

    // Il catalogo ha centinaia di brand: come l'utente, si cerca prima di scegliere.
    await fireEvent.changeText(screen.getByLabelText('Cerca brand'), 'sole');
    await fireEvent.press(screen.getByRole('radio', { name: 'Farmacia Sole' }));
    await fireEvent.changeText(screen.getByLabelText('Alias (facoltativo)'), 'Mamma');
    await fireEvent.press(screen.getByRole('button', { name: 'A mano' }));

    expect(await screen.findByText('Farmacia Sole · Mamma')).toBeOnTheScreen();
    const number = screen.getByLabelText('Numero carta');
    await fireEvent.changeText(number, '12');
    await fireEvent.press(screen.getByRole('button', { name: 'Salva carta' }));
    expect(screen.getByText('Il numero deve avere almeno 4 cifre')).toBeOnTheScreen();

    await fireEvent.changeText(number, '4006381333931');
    expect(screen.getByTestId('code-linear')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('radio', { name: 'QR code' }));
    expect(screen.getByTestId('code-qr')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Salva carta' }));

    expect(await screen.findByText('1 carta · 1 brand')).toBeOnTheScreen();
    expect(useCardsStore.getState().cards[0]).toMatchObject({
      brandId: 'farmacia-sole',
      alias: 'Mamma',
      number: '4006381333931',
      format: 'qr',
    });
  });

  it('passo 1b: crea un brand nuovo al salvataggio', async () => {
    resetStore();
    await renderRouter(TEST_ROUTES, { initialUrl: '/add' });
    await fireEvent.changeText(screen.getByLabelText('Cerca brand'), 'Bottega');
    await fireEvent.press(screen.getByRole('button', { name: 'Brand non presente' }));
    expect(await screen.findByText('Nuovo brand')).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'A mano' }));
    expect(screen.getByText('Inserisci il nome del brand')).toBeOnTheScreen();

    await fireEvent.changeText(screen.getByLabelText('Nome brand'), 'Cinema Lux');
    await fireEvent.press(screen.getByRole('button', { name: 'A mano' }));
    expect(screen.getByText("Questo brand esiste già: sceglilo dall'elenco.")).toBeOnTheScreen();

    await fireEvent.changeText(screen.getByLabelText('Nome brand'), 'Bottega Rosa');
    await fireEvent.press(screen.getByRole('radio', { name: 'Cielo' }));
    await fireEvent.press(screen.getByRole('button', { name: 'A mano' }));
    await fireEvent.changeText(await screen.findByLabelText('Numero carta'), '123456');
    await fireEvent.press(screen.getByRole('button', { name: 'Salva carta' }));

    expect(await screen.findByRole('button', { name: 'Bottega Rosa' })).toBeOnTheScreen();
    expect(
      useCardsStore.getState().customBrands.find((b) => b.name === 'Bottega Rosa'),
    ).toMatchObject({
      color: '#7FB7C9',
    });
  });

  it('passo 1c: brand fisso e numero ordinale della nuova carta', async () => {
    resetStore([
      makeCard({ brandId: 'mercato-verde' }),
      makeCard({ brandId: 'mercato-verde' }),
      makeCard({ brandId: 'mercato-verde' }),
    ]);
    await renderRouter(TEST_ROUTES, { initialUrl: '/add?brandId=mercato-verde' });
    expect(screen.getByText('4ª carta di questo brand')).toBeOnTheScreen();
    expect(screen.queryByLabelText('Cerca brand')).toBeNull();
    expect(
      screen.getByText('Serve a distinguerla dalle altre carte Mercato Verde'),
    ).toBeOnTheScreen();
  });
});
