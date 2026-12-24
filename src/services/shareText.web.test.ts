import * as Clipboard from 'expo-clipboard';

import { shareText } from './shareText.web';

jest.mock('expo-clipboard', () => ({ setStringAsync: jest.fn(() => Promise.resolve(true)) }));

function mockNavigator(share?: () => Promise<void>) {
  Object.defineProperty(globalThis, 'navigator', {
    configurable: true,
    value: share ? { share: jest.fn(share) } : {},
  });
}

beforeEach(() => jest.mocked(Clipboard.setStringAsync).mockClear());

describe('shareText (web)', () => {
  it('usa la Web Share API quando c’è', async () => {
    mockNavigator(() => Promise.resolve());
    await expect(shareText('ciao', 'Carta')).resolves.toBe('shared');
    expect(Clipboard.setStringAsync).not.toHaveBeenCalled();
  });

  it('se l’utente chiude il pannello non copia nulla', async () => {
    mockNavigator(() => Promise.reject(new DOMException('chiuso', 'AbortError')));
    await expect(shareText('ciao', 'Carta')).resolves.toBe('dismissed');
    expect(Clipboard.setStringAsync).not.toHaveBeenCalled();
  });

  it('senza Web Share API, o se fallisce, copia il messaggio negli appunti', async () => {
    mockNavigator();
    await expect(shareText('ciao', 'Carta')).resolves.toBe('copied');
    mockNavigator(() => Promise.reject(new DOMException('no', 'NotAllowedError')));
    await expect(shareText('ciao', 'Carta')).resolves.toBe('copied');
    expect(Clipboard.setStringAsync).toHaveBeenCalledTimes(2);
  });

  it('segnala un errore se la copia negli appunti non riesce', async () => {
    mockNavigator();
    jest.mocked(Clipboard.setStringAsync).mockResolvedValueOnce(false);
    await expect(shareText('ciao', 'Carta')).rejects.toThrow();
  });
});
