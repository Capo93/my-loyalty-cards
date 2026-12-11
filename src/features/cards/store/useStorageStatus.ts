import { create } from 'zustand';

/**
 * Esito della lettura dei dati salvati. Volutamente fuori dallo store persistito:
 * aggiornarlo non deve scrivere sullo storage.
 * - ok: dati letti (o nessun dato al primo avvio)
 * - partial: alcuni record non validi sono stati esclusi
 * - failed: dati illeggibili, l'app parte vuota
 */
export type StorageStatus = 'ok' | 'partial' | 'failed';

interface StorageStatusState {
  status: StorageStatus;
  /** true se il dato originale è stato copiato sulla chiave di backup. */
  backupSaved: boolean;
}

export const useStorageStatus = create<StorageStatusState>()(() => ({
  status: 'ok',
  backupSaved: false,
}));
