import { Redirect, useLocalSearchParams } from 'expo-router';

import { useBrand, useCard } from '../hooks/useCardsData';
import { EditCardForm } from './EditCardForm';

/** Modifica carta (punto aperto della issue, decisione D3). */
export function EditCardScreen() {
  const { cardId } = useLocalSearchParams<{ cardId: string }>();
  const card = useCard(cardId);
  const brand = useBrand(card?.brandId);
  if (!card || !brand) return <Redirect href="/" />;
  return <EditCardForm card={card} brand={brand} />;
}
