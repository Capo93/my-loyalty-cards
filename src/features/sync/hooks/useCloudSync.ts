import { useEffect } from 'react';
import { AppState } from 'react-native';

import { syncController } from '../syncController';
import { useSyncStore } from '../store/useSyncStore';

/**
 * Sincronizzazione automatica (issue #3): all'avvio, al ritorno in primo piano e dopo ogni
 * modifica locale. Da montare una volta, dopo il caricamento dei dati locali.
 */
export function useCloudSync(ready: boolean): void {
  const enabled = useSyncStore((s) => s.enabled);

  useEffect(() => {
    if (!ready || !enabled) return;
    // Appena attivata da enable() la sync è già in corso: non se ne accoda un'altra.
    if (useSyncStore.getState().status !== 'syncing') void syncController.sync();
    const stopWatching = syncController.watchLocalChanges();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void syncController.sync();
    });
    return () => {
      stopWatching();
      subscription.remove();
    };
  }, [ready, enabled]);
}
