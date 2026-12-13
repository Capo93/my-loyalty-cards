import type { SyncedCardsData } from '@/features/cards/store/useCardsStore';
import type { CloudFileStore } from '@/services/cloudFile';

import {
  mergeData,
  parseSnapshot,
  sameData,
  serializeSnapshot,
  type SyncSnapshot,
} from './snapshot';

export interface SyncResult {
  merged: SyncedCardsData;
  /** I dati locali vanno sostituiti con `merged`. */
  changedLocal: boolean;
  /** cards.json è stato riscritto. */
  changedRemote: boolean;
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

  /** Legge cards.json; null se non esiste ancora. */
  async load(): Promise<SyncSnapshot | null> {
    const text = await this.file.read();
    return text === null ? null : parseSnapshot(text);
  }

  async save(data: SyncedCardsData): Promise<void> {
    await this.file.write(serializeSnapshot(data, this.clock()));
  }

  /** Unisce locale e cloud; riscrive il cloud solo se cambia. */
  async sync(local: SyncedCardsData): Promise<SyncResult> {
    const remote = await this.load();
    const merged = mergeData(local, remote, this.clock());
    const changedRemote = remote === null || !sameData(merged, remote);
    if (changedRemote) await this.save(merged);
    return { merged, changedLocal: !sameData(merged, local), changedRemote };
  }

  /** "Elimina dati dal cloud": rimuove cards.json. I dati locali restano. */
  clear(): Promise<void> {
    return this.file.remove();
  }
}
