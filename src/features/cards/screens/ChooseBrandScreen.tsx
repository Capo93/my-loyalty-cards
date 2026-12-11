import { useLocalSearchParams } from 'expo-router';

import { useBrand } from '../hooks/useCardsData';
import { FixedBrandStep } from './FixedBrandStep';
import { PickBrandStep } from './PickBrandStep';

/**
 * Passo 1 dell'aggiunta. Senza parametri: scelta del brand (passo 1).
 * Con `brandId` (dal + del dettaglio brand): brand fisso, si chiede solo l'alias (passo 1c).
 */
export function ChooseBrandScreen() {
  const { brandId } = useLocalSearchParams<{ brandId?: string }>();
  const fixedBrand = useBrand(brandId);
  return fixedBrand ? <FixedBrandStep brand={fixedBrand} /> : <PickBrandStep />;
}
