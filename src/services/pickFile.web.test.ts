import { pickTextFile } from './pickFile.web';

// Il preset di test è React Native (niente DOM): si simula solo l'input file.
type Listener = () => void;
interface FakeInput {
  type: string;
  accept: string;
  files: { text: () => Promise<string> }[] | null;
  listeners: Record<string, Listener>;
  addEventListener: (event: string, listener: Listener) => void;
  click: jest.Mock;
}

let input: FakeInput;
const globals = globalThis as unknown as Record<string, unknown>;

beforeEach(() => {
  input = {
    type: '',
    accept: '',
    files: null,
    listeners: {},
    addEventListener(event, listener) {
      this.listeners[event] = listener;
    },
    click: jest.fn(),
  };
  globals.document = { createElement: () => input };
});

afterAll(() => {
  delete globals.document;
});

describe('pickTextFile (web)', () => {
  it('apre un input file per JSON e restituisce il testo scelto', async () => {
    const result = pickTextFile();
    expect(input).toMatchObject({ type: 'file', accept: '.json,application/json' });
    expect(input.click).toHaveBeenCalled();
    input.files = [{ text: () => Promise.resolve('{"cards":[]}') }];
    input.listeners.change!();
    await expect(result).resolves.toBe('{"cards":[]}');
  });

  it('restituisce null se l’utente chiude la finestra', async () => {
    const result = pickTextFile();
    input.listeners.cancel!();
    await expect(result).resolves.toBeNull();
  });
});
