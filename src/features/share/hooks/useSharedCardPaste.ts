import { useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';

import { findCatalogBrand } from '@/features/cards/catalog';
import { useCardsStore } from '@/features/cards/store/useCardsStore';
import type { Brand } from '@/features/cards/types';
import { planImport } from '@/features/export/importCards';
import { createId } from '@/utils/text';

import { parseShareMessage, ShareCodeError, sharedCardData } from '../shareCode';

type Preview =
  | { kind: 'empty' }
  | { kind: 'invalid'; error: string }
  | { kind: 'card'; brand: Brand; number: string; alreadyPresent: boolean };

/**
 * Lettura del messaggio incollato e aggiunta della carta condivisa (issue #11), con le regole
 * dell'import: brand per id poi per nome, nessun doppione per brand e codice.
 */
export function useSharedCardPaste(text: string) {
  const router = useRouter();
  const customBrands = useCardsStore((s) => s.customBrands);
  const cards = useCardsStore((s) => s.cards);
  const [saveError, setSaveError] = useState<string>();

  const preview = useMemo((): Preview => {
    if (text.trim() === '') return { kind: 'empty' };
    let payload;
    try {
      payload = parseShareMessage(text);
    } catch (error) {
      return {
        kind: 'invalid',
        error: error instanceof ShareCodeError ? error.message : 'Il messaggio non è leggibile.',
      };
    }
    const incoming = sharedCardData(payload, new Date(), 'anteprima');
    const plan = planImport({ customBrands, cards }, incoming, new Date(), () => 'anteprima');
    // Anche se la carta c'è già, l'anteprima mostra il brand salvato da chi riceve.
    const brandId = plan.toAdd.cards[0]?.brandId ?? plan.brandIds[payload.b] ?? payload.b;
    const brand =
      findCatalogBrand(brandId) ??
      customBrands.find((b) => b.id === brandId) ??
      plan.toAdd.customBrands.find((b) => b.id === brandId) ??
      incoming.customBrands[0];
    if (!brand) return { kind: 'invalid', error: 'Il messaggio non è leggibile.' };
    return { kind: 'card', brand, number: payload.n, alreadyPresent: plan.added === 0 };
  }, [text, customBrands, cards]);

  const add = useCallback(() => {
    try {
      const payload = parseShareMessage(text);
      const now = new Date();
      // Calcolo e scrittura senza await in mezzo: lo stato letto è quello attuale.
      const state = useCardsStore.getState();
      const plan = planImport(state, sharedCardData(payload, now, createId()), now, createId);
      if (plan.added > 0) state.addImported(plan.toAdd);
      setSaveError(undefined);
      router.dismissTo('/');
    } catch {
      setSaveError('Non è stato possibile aggiungere la carta. Riprova.');
    }
  }, [router, text]);

  return { preview, add, saveError };
}
