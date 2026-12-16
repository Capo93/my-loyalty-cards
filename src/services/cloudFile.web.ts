/**
 * Web: nessun cloud (decisione D1 della issue #3). Le carte restano nello storage del browser.
 * Stessa interfaccia della versione nativa.
 */
import type { CloudFileStore } from './cloudFile.types';

export type { CloudFileStore };

export const CLOUD_FILE_NAME = 'cards.json';

const unavailable = () => Promise.reject(new Error('Cloud non disponibile sul web'));

export const cloudFile: CloudFileStore = {
  isAvailable: () => Promise.resolve(false),
  read: unavailable,
  write: unavailable,
  remove: unavailable,
};
