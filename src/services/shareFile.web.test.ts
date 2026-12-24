import { shareTextFile } from './shareFile.web';

// Il preset di test è React Native (niente DOM): si simulano solo le API usate da shareTextFile.
interface FakeLink {
  href: string;
  download: string;
  click: jest.Mock;
  remove: jest.Mock;
}

const file = {
  name: 'le-mie-carte-2026-12-24-092330.json',
  content: '{"cards":[]}',
  mimeType: 'application/json',
  uti: 'public.json',
  dialogTitle: 'Esporta carte',
};

let links: FakeLink[] = [];
const globals = globalThis as unknown as Record<string, unknown>;

function mockWebShare(canShare: boolean | undefined, share?: () => Promise<void>) {
  Object.defineProperty(globalThis, 'navigator', {
    configurable: true,
    value:
      canShare === undefined
        ? {}
        : { canShare: jest.fn(() => canShare), share: jest.fn(share ?? (() => Promise.resolve())) },
  });
}

beforeEach(() => {
  links = [];
  globals.document = {
    createElement: () => {
      const link: FakeLink = { href: '', download: '', click: jest.fn(), remove: jest.fn() };
      links.push(link);
      return link;
    },
    body: { appendChild: jest.fn() },
  };
  URL.createObjectURL = jest.fn(() => 'blob:export');
  URL.revokeObjectURL = jest.fn();
});

afterAll(() => {
  delete globals.document;
});

describe('shareTextFile (web)', () => {
  it('usa la Web Share API con il file quando il browser la supporta', async () => {
    mockWebShare(true);
    await shareTextFile(file);
    const nav = navigator as unknown as { share: jest.Mock };
    const data = nav.share.mock.calls[0]![0] as { files: File[]; title: string };
    expect(data.title).toBe('Esporta carte');
    expect(data.files[0]!.name).toBe(file.name);
    expect(await data.files[0]!.text()).toBe(file.content);
    expect(links).toHaveLength(0);
  });

  it('se l’utente chiude il pannello non scarica nulla', async () => {
    mockWebShare(true, () => Promise.reject(new DOMException('chiuso', 'AbortError')));
    await expect(shareTextFile(file)).resolves.toBeUndefined();
    expect(links).toHaveLength(0);
  });

  it('scarica il file se la condivisione non è supportata o non riesce', async () => {
    mockWebShare(undefined);
    await shareTextFile(file);
    mockWebShare(false);
    await shareTextFile(file);
    mockWebShare(true, () => Promise.reject(new DOMException('negato', 'NotAllowedError')));
    await shareTextFile(file);
    expect(links).toHaveLength(3);
    for (const link of links) {
      expect(link).toMatchObject({ href: 'blob:export', download: file.name });
      expect(link.click).toHaveBeenCalled();
    }
  });
});
