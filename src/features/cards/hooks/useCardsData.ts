import { useMemo } from 'react';

import { sortCards, summarizeBrands } from '../selectors';
import { useCardsStore } from '../store/useCardsStore';
import type { Brand, BrandSummary, LoyaltyCard } from '../types';

/** Riquadri della Home (un brand per riquadro, ordine alfabetico). */
export function useBrandSummaries(): BrandSummary[] {
  const brands = useCardsStore((s) => s.brands);
  const cards = useCardsStore((s) => s.cards);
  return useMemo(() => summarizeBrands(brands, cards), [brands, cards]);
}

export function useBrand(brandId: string | undefined): Brand | undefined {
  return useCardsStore((s) => s.brands.find((b) => b.id === brandId));
}

export function useBrandCards(brandId: string | undefined): LoyaltyCard[] {
  const cards = useCardsStore((s) => s.cards);
  return useMemo(() => sortCards(cards.filter((c) => c.brandId === brandId)), [cards, brandId]);
}

export function useCard(cardId: string | undefined): LoyaltyCard | undefined {
  return useCardsStore((s) => s.cards.find((c) => c.id === cardId));
}
