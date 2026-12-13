import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { storage } from '@/services/storage';

export type SyncStatus = 'idle' | 'syncing' | 'ok' | 'offline' | 'error';

interface SyncState {
  /** Toggle "Sincronizza con iCloud/Google Drive". Spento di default: si attiva per scelta. */
  enabled: boolean;
  lastSyncAt: string | null;
  status: SyncStatus;
  /** Messaggio per l'utente quando status è offline o error. */
  message: string | null;
}

export const SYNC_STORAGE_KEY = 'my-loyalty-cards/sync';

export const useSyncStore = create<SyncState>()(
  persist((): SyncState => ({ enabled: false, lastSyncAt: null, status: 'idle', message: null }), {
    name: SYNC_STORAGE_KEY,
    version: 1,
    storage: createJSONStorage(() => storage),
    partialize: ({ enabled, lastSyncAt }) => ({ enabled, lastSyncAt }),
    // Dato esterno: si tengono solo campi del tipo atteso.
    merge: (persisted, current) => {
      const p = (persisted ?? {}) as Partial<Record<keyof SyncState, unknown>>;
      return {
        ...current,
        enabled: typeof p.enabled === 'boolean' ? p.enabled : current.enabled,
        lastSyncAt: typeof p.lastSyncAt === 'string' ? p.lastSyncAt : current.lastSyncAt,
      };
    },
  }),
);
