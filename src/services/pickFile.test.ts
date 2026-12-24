import { File } from 'expo-file-system';

import { FileTooLargeError, pickTextFile } from './pickFile';

jest.mock('expo-file-system', () => ({ File: { pickFileAsync: jest.fn() } }));

const pick = jest.mocked(File.pickFileAsync);
const picked = (text: string, size = text.length) =>
  ({ canceled: false, result: { size, text: () => Promise.resolve(text) } }) as never;

describe('pickTextFile', () => {
  it('restituisce il testo del file scelto, cercando solo file JSON su iOS', async () => {
    pick.mockResolvedValueOnce(picked('{"cards":[]}'));
    await expect(pickTextFile(1000)).resolves.toBe('{"cards":[]}');
    // Il preset di test è iOS.
    expect(pick).toHaveBeenCalledWith({ mimeTypes: ['application/json'] });
  });

  it('restituisce null se l’utente annulla', async () => {
    pick.mockResolvedValueOnce({ canceled: true, result: null } as never);
    await expect(pickTextFile(1000)).resolves.toBeNull();
  });

  it('non legge un file troppo grande', async () => {
    pick.mockResolvedValueOnce(picked('x', 2000));
    await expect(pickTextFile(1000)).rejects.toBeInstanceOf(FileTooLargeError);
  });
});
