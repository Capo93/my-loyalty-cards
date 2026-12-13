import { useMemo } from 'react';

import { CATALOG_BRANDS, findCatalogBrand } from '../catalog';
import { sortCards, summarizeBrands } from '../selectors';
import { useCardsStore } from '../store/useCardsStore';
import type { Brand, BrandSummary, LoyaltyCard } from '../types';

/** Catalogo + brand creati dall'utente. */
export function useAllBrands(): Brand[] {
  const customBrands = useCardsStore((s) => s.customBrands);
  return useMemo(() => [...CATALOG_BRANDS, ...customBrands], [customBrands]);
}

/** Riquadri della Home (un brand per riquadro, ordine alfabetico). */
export function useBrandSummaries(): BrandSummary[] {
  const brands = useAllBrands();
  const cards = useCardsStore((s) => s.cards);
  return useMemo(() => summarizeBrands(brands, cards), [brands, cards]);
}

export function useBrand(brandId: string | undefined): Brand | undefined {
  const custom = useCardsStore((s) => s.customBrands.find((b) => b.id === brandId));
  return brandId ? (findCatalogBrand(brandId) ?? custom) : undefined;
}

export function useBrandCards(brandId: string | undefined): LoyaltyCard[] {
  const cards = useCardsStore((s) => s.cards);
  return useMemo(() => sortCards(cards.filter((c) => c.brandId === brandId)), [cards, brandId]);
}

export function useCard(cardId: string | undefined): LoyaltyCard | undefined {
  return useCardsStore((s) => s.cards.find((c) => c.id === cardId));
}
