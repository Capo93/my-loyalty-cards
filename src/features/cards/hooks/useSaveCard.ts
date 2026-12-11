import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';

import type { CardDraft } from '../draft';
import { useCardsStore } from '../store/useCardsStore';
import type { CodeFormat } from '../types';

/** Salva la carta del flusso di aggiunta e torna alla Home. */
export function useSaveCard(draft: CardDraft | null) {
  const addCard = useCardsStore((s) => s.addCard);
  const router = useRouter();
  const [error, setError] = useState<string>();

  const save = useCallback(
    (number: string, format: CodeFormat) => {
      if (!draft) return;
      try {
        addCard({ brand: draft.choice, alias: draft.alias, number, format });
        setError(undefined);
        router.dismissTo('/');
      } catch {
        setError('Non è stato possibile salvare la carta. Riprova.');
      }
    },
    [addCard, draft, router],
  );

  return { save, error };
}
