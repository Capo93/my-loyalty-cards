import * as Sharing from 'expo-sharing';

import { shareTextFile, ShareUnavailableError } from './shareFile';

const mockFiles = new Map<string, string>();

jest.mock('expo-file-system', () => {
  class File {
    uri: string;
    constructor(dir: string, name: string) {
      this.uri = `${dir}/${name}`;
    }
    create(options?: { overwrite?: boolean }) {
      if (mockFiles.has(this.uri) && !options?.overwrite) throw new Error('esiste già');
      mockFiles.set(this.uri, '');
    }
    write(content: string) {
      // Scrittura asincrona, come in expo-file-system 58.
      return new Promise<void>((resolve) =>
        setTimeout(() => {
          mockFiles.set(this.uri, content);
          resolve();
        }, 0),
      );
    }
  }
  return { File, Paths: { cache: 'file:///cache' } };
});

jest.mock('expo-sharing', () => ({
  isAvailableAsync: jest.fn(() => Promise.resolve(true)),
  shareAsync: jest.fn(() => Promise.resolve()),
}));

const file = {
  name: 'le-mie-carte-2026-12-24-092330.json',
  content: '{"cards":[]}',
  mimeType: 'application/json',
  uti: 'public.json',
  dialogTitle: 'Esporta carte',
};

beforeEach(() => {
  mockFiles.clear();
  jest.mocked(Sharing.shareAsync).mockClear();
});

describe('shareTextFile', () => {
  it('apre il pannello con il file già scritto nella cache', async () => {
    let contentAtShare: string | undefined;
    jest.mocked(Sharing.shareAsync).mockImplementationOnce((uri) => {
      contentAtShare = mockFiles.get(uri);
      return Promise.resolve();
    });
    await shareTextFile(file);
    expect(Sharing.shareAsync).toHaveBeenCalledWith(`file:///cache/${file.name}`, {
      mimeType: 'application/json',
      UTI: 'public.json',
      dialogTitle: 'Esporta carte',
    });
    expect(contentAtShare).toBe(file.content);
  });

  it('sovrascrive un export con lo stesso nome', async () => {
    mockFiles.set(`file:///cache/${file.name}`, 'vecchio');
    await shareTextFile(file);
    expect(mockFiles.get(`file:///cache/${file.name}`)).toBe(file.content);
  });

  it('senza condivisione disponibile rifiuta con ShareUnavailableError', async () => {
    jest.mocked(Sharing.isAvailableAsync).mockResolvedValueOnce(false);
    await expect(shareTextFile(file)).rejects.toBeInstanceOf(ShareUnavailableError);
    expect(Sharing.shareAsync).not.toHaveBeenCalled();
  });
});
