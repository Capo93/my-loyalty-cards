import { normalizeForSearch, pluralize } from '@/utils/text';

import type { Brand, BrandSummary, LoyaltyCard } from './types';

const collator = new Intl.Collator('it', { sensitivity: 'base' });

/** Un riquadro per brand con almeno una carta, in ordine alfabetico (decisione D3). */
export function summarizeBrands(
  brands: readonly Brand[],
  cards: readonly LoyaltyCard[],
): BrandSummary[] {
  const byBrand = new Map<string, LoyaltyCard[]>();
  for (const card of cards) {
    const list = byBrand.get(card.brandId) ?? [];
    list.push(card);
    byBrand.set(card.brandId, list);
  }
  return brands
    .filter((brand) => byBrand.has(brand.id))
    .map((brand) => ({ brand, cards: sortCards(byBrand.get(brand.id) ?? []) }))
    .sort((a, b) => collator.compare(a.brand.name, b.brand.name));
}

/** Carte di un brand in ordine di inserimento: la più recente sta davanti nella pila. */
export function sortCards(cards: readonly LoyaltyCard[]): LoyaltyCard[] {
  return [...cards].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

/** Filtra per nome del brand o alias della carta. */
export function filterSummaries(summaries: readonly BrandSummary[], query: string): BrandSummary[] {
  const q = normalizeForSearch(query);
  if (!q) return [...summaries];
  return summaries.filter(
    ({ brand, cards }) =>
      normalizeForSearch(brand.name).includes(q) ||
      cards.some((c) => normalizeForSearch(c.alias).includes(q)),
  );
}

export function filterBrands(brands: readonly Brand[], query: string): Brand[] {
  const q = normalizeForSearch(query);
  const sorted = [...brands].sort((a, b) => collator.compare(a.name, b.name));
  return q ? sorted.filter((b) => normalizeForSearch(b.name).includes(q)) : sorted;
}

export function countLabel(cardCount: number, brandCount: number): string {
  return `${pluralize(cardCount, 'carta', 'carte')} · ${brandCount} brand`;
}

export function cardTitle(card: LoyaltyCard, brand: Brand): string {
  return card.alias.trim() || brand.name;
}
