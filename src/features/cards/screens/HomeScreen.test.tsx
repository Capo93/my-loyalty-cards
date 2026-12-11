import { fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';

import { makeCard, resetStore } from '../testUtils';
import { TEST_ROUTES } from '../testRoutes';

describe('HomeScreen', () => {
  it('al primo avvio mostra lo stato vuoto e porta all’aggiunta', async () => {
    resetStore();
    await renderRouter(TEST_ROUTES, { initialUrl: '/' });
    expect(screen.getByText('Nessuna carta salvata')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Aggiungi una carta' }));
    expect(await screen.findByText('Scegli il brand della carta')).toBeOnTheScreen();
  });

  it('mostra contatore, griglia e chip solo per i brand con più carte', async () => {
    resetStore([
      makeCard({ brandId: 'mercato-verde' }),
      makeCard({ brandId: 'mercato-verde' }),
      makeCard({ brandId: 'cinema-lux' }),
    ]);
    await renderRouter(TEST_ROUTES, { initialUrl: '/' });
    expect(screen.getByText('3 carte · 2 brand')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Mercato Verde, 2 carte' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Cinema Lux' })).toBeOnTheScreen();
    expect(screen.getByTestId('chip-mercato-verde')).toBeOnTheScreen();
    expect(screen.queryByTestId('chip-cinema-lux')).toBeNull();
  });

  it('la ricerca filtra e mostra lo stato senza risultati', async () => {
    resetStore([
      makeCard({ brandId: 'mercato-verde', alias: 'Laura' }),
      makeCard({ brandId: 'cinema-lux' }),
    ]);
    await renderRouter(TEST_ROUTES, { initialUrl: '/' });
    const search = screen.getByLabelText('Cerca carte');
    await fireEvent.changeText(search, 'laura');
    expect(screen.getByRole('button', { name: 'Mercato Verde' })).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Cinema Lux' })).toBeNull();
    await fireEvent.changeText(search, 'zzz');
    expect(screen.getByText('Nessun risultato')).toBeOnTheScreen();
  });

  it('brand con una carta → sovraimpressione; con più carte → dettaglio brand', async () => {
    resetStore([
      makeCard({ brandId: 'mercato-verde', alias: 'Laura' }),
      makeCard({ brandId: 'mercato-verde', alias: 'Personale' }),
      makeCard({ brandId: 'cinema-lux', number: '4006381333931' }),
    ]);
    await renderRouter(TEST_ROUTES, { initialUrl: '/' });
    await fireEvent.press(screen.getByRole('button', { name: 'Cinema Lux' }));
    expect(await screen.findByText('Mostra il codice alla cassa')).toBeOnTheScreen();
    expect(screen.getByText('4 006381 333931')).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Chiudi' }));
    await fireEvent.press(await screen.findByRole('button', { name: 'Mercato Verde, 2 carte' }));
    expect(await screen.findByText('2 carte salvate')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: /^Laura, Barcode/ })).toBeOnTheScreen();
  });
});
