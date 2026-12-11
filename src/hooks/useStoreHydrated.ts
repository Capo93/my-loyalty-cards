import { useSyncExternalStore } from 'react';

interface PersistApi {
  hasHydrated: () => boolean;
  onFinishHydration: (listener: () => void) => () => void;
}

/** true quando lo store persistito ha finito di leggere lo storage. */
export function useStoreHydrated(persistApi: PersistApi): boolean {
  return useSyncExternalStore(persistApi.onFinishHydration, persistApi.hasHydrated, () => false);
}
