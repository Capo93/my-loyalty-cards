import { TEST_BRANDS } from './testFixtures';
import { useCardsStore } from './store/useCardsStore';
import type { LoyaltyCard } from './types';

let seq = 0;

/** Carta di prova; createdAt crescente per un ordine stabile nella pila. */
export function makeCard(
  overrides: Partial<LoyaltyCard> & Pick<LoyaltyCard, 'brandId'>,
): LoyaltyCard {
  seq += 1;
  return {
    id: `card-${seq}`,
    alias: '',
    number: `40063813339${String(seq).padStart(2, '0')}`,
    format: 'barcode',
    createdAt: new Date(2026, 0, 1, 0, 0, seq).toISOString(),
    ...overrides,
  };
}

export function resetStore(cards: LoyaltyCard[] = []) {
  useCardsStore.setState({ customBrands: [...TEST_BRANDS], cards, deletedCards: {} });
}
