import { useCallback, useRef, useState } from 'react';

import type { Brand, LoyaltyCard } from '@/features/cards/types';
import { shareText } from '@/services/shareText';

import { shareMessage } from '../shareCode';

/** Condivisione di una carta come messaggio di testo (issue #11). */
export function useShareCard() {
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);
  const inFlight = useRef(false);

  const share = useCallback(async (brand: Brand, card: LoyaltyCard) => {
    if (inFlight.current) return;
    inFlight.current = true;
    setMessage(null);
    try {
      const result = await shareText(shareMessage(brand, card), `Carta ${brand.name}`);
      if (result === 'copied') {
        setMessage({
          text: 'Messaggio copiato: incollalo nella chat che preferisci.',
          error: false,
        });
      }
    } catch {
      setMessage({ text: 'Non è stato possibile condividere la carta. Riprova.', error: true });
    } finally {
      inFlight.current = false;
    }
  }, []);

  return { share, message };
}
