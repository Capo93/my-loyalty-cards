import type { SyncStatus } from './store/useSyncStore';

const DATE_FORMAT = new Intl.DateTimeFormat('it-IT', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

/** Testo di stato della sincronizzazione mostrato nelle impostazioni. */
export function formatSyncStatus(s: {
  enabled: boolean;
  status: SyncStatus;
  lastSyncAt: string | null;
  message: string | null;
}): string {
  // Prima gli errori: anche un collegamento non riuscito (sync rimasta spenta) va spiegato.
  if ((s.status === 'error' || s.status === 'offline') && s.message) return s.message;
  if (!s.enabled) return 'Disattivata: le carte restano solo su questo dispositivo.';
  if (s.status === 'syncing') return 'Sincronizzazione in corso…';
  if (!s.lastSyncAt) return 'Non ancora sincronizzata.';
  return `Ultima sincronizzazione: ${DATE_FORMAT.format(new Date(s.lastSyncAt))}`;
}
