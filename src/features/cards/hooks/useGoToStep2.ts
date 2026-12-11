import { useRouter } from 'expo-router';
import { useCallback } from 'react';

import { draftToParams, type CardDraft } from '../draft';

export type Step2Mode = 'scan' | 'manual';

/** Dal passo 1 (1, 1b, 1c) al passo 2: scansione o inserimento manuale. */
export function useGoToStep2() {
  const router = useRouter();
  return useCallback(
    (draft: CardDraft, mode: Step2Mode) =>
      router.push({
        pathname: mode === 'scan' ? '/add/scan' : '/add/manual',
        params: draftToParams(draft),
      }),
    [router],
  );
}
