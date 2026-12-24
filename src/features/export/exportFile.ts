import type { SyncedCardsData } from '@/features/cards/store/useCardsStore';
import { normalize, SNAPSHOT_SCHEMA_VERSION } from '@/features/sync/snapshot';

/** Prefisso del nome del file esportato. */
export const EXPORT_FILE_PREFIX = 'le-mie-carte';

export const EXPORT_MIME_TYPE = 'application/json';

const pad = (n: number) => String(n).padStart(2, '0');

/**
 * Nome del file di export con data e ora locali fino ai secondi, es.
 * `le-mie-carte-2026-12-24-092330.json`. Niente ":" (non valido in molti file system).
 */
export function exportFileName(now: Date): string {
  const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const time = `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  return `${EXPORT_FILE_PREFIX}-${date}-${time}.json`;
}

/**
 * Contenuto del file di export: stesso formato di cards.json del sync (issue #3), così lo rilegge
 * `parseSnapshot`, ma senza le carte eliminate, che non interessano a chi riceve il file.
 */
export function serializeExport(
  data: Pick<SyncedCardsData, 'customBrands' | 'cards'>,
  now: Date,
): string {
  const { customBrands, cards } = normalize({ ...data, deletedCards: {} });
  return JSON.stringify(
    { schemaVersion: SNAPSHOT_SCHEMA_VERSION, updatedAt: now.toISOString(), customBrands, cards },
    null,
    2,
  );
}
