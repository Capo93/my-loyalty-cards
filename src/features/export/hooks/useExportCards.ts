import { useCallback, useRef, useState } from 'react';

import { useCardsStore } from '@/features/cards/store/useCardsStore';
import { shareTextFile, ShareUnavailableError } from '@/services/shareFile';

import { EXPORT_MIME_TYPE, exportFileName, serializeExport } from '../exportFile';

export type ExportStatus = 'idle' | 'exporting' | 'error';

/** Export delle carte in un file JSON condiviso con il pannello di sistema (issue #10). */
export function useExportCards() {
  const cardCount = useCardsStore((s) => s.cards.length);
  const [status, setStatus] = useState<ExportStatus>('idle');
  const [message, setMessage] = useState<string | null>(null);
  // Due tap prima del re-render aprirebbero due pannelli (su Android il secondo fallisce).
  const inFlight = useRef(false);

  const exportCards = useCallback(async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    setStatus('exporting');
    setMessage(null);
    const now = new Date();
    const { customBrands, cards } = useCardsStore.getState();
    try {
      await shareTextFile({
        name: exportFileName(now),
        content: serializeExport({ customBrands, cards }, now),
        mimeType: EXPORT_MIME_TYPE,
        uti: 'public.json',
        dialogTitle: 'Esporta carte',
      });
      setStatus('idle');
    } catch (error) {
      setStatus('error');
      setMessage(
        error instanceof ShareUnavailableError
          ? 'La condivisione dei file non è disponibile su questo dispositivo.'
          : 'Non è stato possibile esportare le carte. Riprova.',
      );
    } finally {
      inFlight.current = false;
    }
  }, []);

  return { cardCount, status, message, exportCards };
}
