import { File } from 'expo-file-system';

import { pickTextFile } from './pickFile';

jest.mock('expo-file-system', () => ({ File: { pickFileAsync: jest.fn() } }));

const pick = jest.mocked(File.pickFileAsync);

describe('pickTextFile', () => {
  it('restituisce il testo del file scelto', async () => {
    pick.mockResolvedValueOnce({
      canceled: false,
      result: { text: () => Promise.resolve('{"cards":[]}') },
    } as never);
    await expect(pickTextFile()).resolves.toBe('{"cards":[]}');
    expect(pick).toHaveBeenCalledWith({
      mimeTypes: ['application/json', 'text/plain', 'application/octet-stream'],
    });
  });

  it('restituisce null se l’utente annulla', async () => {
    pick.mockResolvedValueOnce({ canceled: true, result: null } as never);
    await expect(pickTextFile()).resolves.toBeNull();
  });
});
