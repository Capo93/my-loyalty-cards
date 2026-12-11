import { useCallback, useEffect, useRef, useState } from 'react';

import { brightness } from '@/services/brightness';

interface ScreenBrightness {
  /** false sul web o dove il dispositivo non lo consente. */
  available: boolean;
  /** 0–1 */
  value: number;
  setValue: (value: number) => void;
}

/**
 * Controlla la luminosità dello schermo finché il componente è montato
 * e ripristina il valore iniziale all'uscita.
 */
export function useScreenBrightness(): ScreenBrightness {
  const [available, setAvailable] = useState(false);
  const [value, setLocalValue] = useState(1);
  const initial = useRef<number | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        if (!(await brightness.isAvailable())) return;
        const current = await brightness.get();
        if (!active) return;
        initial.current = current;
        setLocalValue(current);
        setAvailable(true);
      } catch {
        // La luminosità è un aiuto, non un requisito: se non si può leggere, lo slider resta disattivato.
      }
    })();
    return () => {
      active = false;
      if (initial.current !== null) {
        brightness.set(initial.current).catch(() => undefined);
      }
    };
  }, []);

  const setValue = useCallback(
    (next: number) => {
      const clamped = Math.min(1, Math.max(0, next));
      setLocalValue(clamped);
      if (available) brightness.set(clamped).catch(() => undefined);
    },
    [available],
  );

  return { available, value, setValue };
}
