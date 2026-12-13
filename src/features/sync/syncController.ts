import { useCardsStore, type SyncedCardsData } from '@/features/cards/store/useCardsStore';
import {
  connectAccount,
  disconnectAccount,
  NEEDS_ACCOUNT_LINK,
  restoreAccount,
} from '@/services/cloudAccount';
import { cloudFile, type CloudFileStore } from '@/services/cloudFile';

import { CloudSyncService } from './CloudSyncService';
import { SnapshotError } from './snapshot';
import { useSyncStore } from './store/useSyncStore';

export interface SyncAccount {
  connect(): Promise<boolean>;
  restore(): Promise<boolean>;
  disconnect(): Promise<void>;
}

const OFFLINE_MESSAGE = 'Cloud non raggiungibile: le carte restano salvate su questo dispositivo.';
const NO_ACCOUNT_MESSAGE = 'Account non collegato: le carte restano salvate su questo dispositivo.';

function localData(): SyncedCardsData {
  const { customBrands, cards, deletedCards } = useCardsStore.getState();
  return { customBrands, cards, deletedCards };
}

/**
 * Coordina store locale e cloud: una sola sync alla volta (le richieste arrivate nel frattempo
 * ne accodano un'altra) e nessun errore che blocchi l'app, che resta sempre utilizzabile offline.
 */
export function createSyncController(file: CloudFileStore, account: SyncAccount) {
  const service = new CloudSyncService(file);
  let inFlight: Promise<void> | null = null;
  let again = false;
  /** Vero mentre si applicano i dati uniti: quella modifica non deve rilanciare la sync. */
  let applying = false;

  async function runOnce(): Promise<void> {
    const set = useSyncStore.setState;
    set({ status: 'syncing', message: null });
    try {
      if (!(await account.restore())) {
        set({ status: 'offline', message: NO_ACCOUNT_MESSAGE });
        return;
      }
      if (!(await service.isAvailable())) {
        set({ status: 'offline', message: OFFLINE_MESSAGE });
        return;
      }
      const result = await service.sync(localData());
      // Lo stato può essere stato spento durante la sync: in quel caso non si tocca nulla.
      if (!useSyncStore.getState().enabled) return;
      if (result.changedLocal) {
        applying = true;
        try {
          useCardsStore.getState().applySynced(result.merged);
        } finally {
          applying = false;
        }
      }
      set({ status: 'ok', lastSyncAt: new Date().toISOString() });
    } catch (error) {
      set({
        status: 'error',
        message:
          error instanceof SnapshotError
            ? error.message
            : 'Sincronizzazione non riuscita. Riproveremo più tardi; le carte restano su questo dispositivo.',
      });
    }
  }

  function sync(): Promise<void> {
    if (!useSyncStore.getState().enabled) return Promise.resolve();
    if (inFlight) {
      again = true;
      return inFlight;
    }
    inFlight = runOnce().finally(() => {
      inFlight = null;
      if (again) {
        again = false;
        void sync();
      }
    });
    return inFlight;
  }

  /** Attiva la sync (collega l'account dove serve). false se l'utente annulla il login. */
  async function enable(): Promise<boolean> {
    try {
      if (!(await account.connect())) return false;
    } catch {
      useSyncStore.setState({
        status: 'error',
        message: 'Non è stato possibile collegare l’account. Riprova più tardi.',
      });
      return false;
    }
    useSyncStore.setState({ enabled: true });
    await sync();
    return true;
  }

  /** Disattiva la sync: i dati restano sia sul dispositivo sia nel cloud. */
  async function disable(): Promise<void> {
    useSyncStore.setState({ enabled: false, status: 'idle', message: null });
    await account.disconnect().catch(() => undefined);
  }

  /** "Elimina dati dal cloud": rimuove cards.json e spegne la sync, altrimenti lo ricreerebbe. */
  async function deleteCloudData(): Promise<boolean> {
    try {
      await inFlight;
      if (!(await account.restore())) throw new Error('account');
      await service.clear();
      useSyncStore.setState({ enabled: false, lastSyncAt: null, status: 'idle', message: null });
      await account.disconnect().catch(() => undefined);
      return true;
    } catch {
      useSyncStore.setState({
        status: 'error',
        message:
          'Non è stato possibile eliminare i dati dal cloud. Controlla la connessione e riprova.',
      });
      return false;
    }
  }

  /** Sync dopo ogni modifica locale (con attesa, per raggruppare modifiche ravvicinate). */
  function watchLocalChanges(delayMs = 2000): () => void {
    let timer: ReturnType<typeof setTimeout> | null = null;
    const unsubscribe = useCardsStore.subscribe((state, prev) => {
      if (applying) return;
      const changed =
        state.cards !== prev.cards ||
        state.customBrands !== prev.customBrands ||
        state.deletedCards !== prev.deletedCards;
      if (!changed) return;
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        timer = null;
        void sync();
      }, delayMs);
    });
    return () => {
      if (timer) clearTimeout(timer);
      unsubscribe();
    };
  }

  return { sync, enable, disable, deleteCloudData, watchLocalChanges };
}

export type SyncController = ReturnType<typeof createSyncController>;

export const syncController = createSyncController(cloudFile, {
  connect: connectAccount,
  restore: restoreAccount,
  disconnect: disconnectAccount,
});

export { NEEDS_ACCOUNT_LINK };
