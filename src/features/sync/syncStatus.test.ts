import { formatSyncStatus } from './syncStatus';

describe('formatSyncStatus', () => {
  it('mostra l’errore anche se la sync è rimasta spenta', () => {
    expect(
      formatSyncStatus({ enabled: false, status: 'error', lastSyncAt: null, message: 'Errore X' }),
    ).toBe('Errore X');
    expect(
      formatSyncStatus({ enabled: false, status: 'idle', lastSyncAt: null, message: null }),
    ).toMatch('Disattivata');
    expect(formatSyncStatus({ enabled: true, status: 'ok', lastSyncAt: null, message: null })).toBe(
      'Non ancora sincronizzata.',
    );
  });
});
