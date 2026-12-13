import type { SyncedCardsData } from '@/features/cards/store/useCardsStore';
import type { CloudFileStore } from '@/services/cloudFile.types';

import {
  isEmptyData,
  mergeData,
  normalize,
  parseSnapshot,
  sameData,
  serializeSnapshot,
  type ParsedSnapshot,
} from './snapshot';

export interface SyncResult {
  merged: SyncedCardsData;
  /** I dati locali vanno aggiornati con `merged`. */
  changedLocal: boolean;
  /** cards.json è stato riscritto. */
  changedRemote: boolean;
  /**
   * Il file nel cloud contiene dati che questa versione non sa leggere (salvati da una versione
   * più recente): non viene riscritto, per non perderli.
   */
  remoteNeedsNewerApp: boolean;
}

/**
 * Sincronizzazione offline-first di cards.json con il cloud dell'utente (issue #3).
 * Non conosce né lo store né la piattaforma: riceve il file cloud e i dati locali.
 */
export class CloudSyncService {
  constructor(
    private readonly file: CloudFileStore,
    private readonly clock: () => Date = () => new Date(),
  ) {}

  isAvailable(): Promise<boolean> {
    return this.file.isAvailable();
  }

  /** Legge cards.json; null se non esiste (o non è ancora visibile sul dispositivo). */
  async load(): Promise<ParsedSnapshot | null> {
    const text = await this.file.read();
    return text === null ? null : parseSnapshot(text);
  }

  async save(data: SyncedCardsData): Promise<void> {
    await this.file.write(serializeSnapshot(data, this.clock()));
  }

  /** Unisce locale e cloud; riscrive il cloud solo se cambia e solo se è sicuro farlo. */
  async sync(local: SyncedCardsData): Promise<SyncResult> {
    const remote = await this.load();
    // File non trovato e nulla in locale (es. subito dopo una reinstallazione, quando iCloud
    // non ha ancora reso visibile il file): non si scrive un cards.json vuoto sopra quello vero.
    if (remote === null && isEmptyData(local)) {
      return {
        merged: normalize(local),
        changedLocal: false,
        changedRemote: false,
        remoteNeedsNewerApp: false,
      };
    }
    const merged = mergeData(local, remote, this.clock());
    const remoteNeedsNewerApp = remote !== null && remote.unreadable > 0;
    const changedRemote = !remoteNeedsNewerApp && (remote === null || !sameData(merged, remote));
    if (changedRemote) await this.save(merged);
    return { merged, changedLocal: !sameData(merged, local), changedRemote, remoteNeedsNewerApp };
  }

  /** "Elimina dati dal cloud": rimuove cards.json. I dati locali restano. */
  clear(): Promise<void> {
    return this.file.remove();
  }
}
