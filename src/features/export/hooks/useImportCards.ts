import { useCallback, useRef, useState } from 'react';

import { useCardsStore } from '@/features/cards/store/useCardsStore';
import { pickTextFile } from '@/services/pickFile';
import { createId } from '@/utils/text';

import { ImportFileError, type ImportPlan, parseImportFile, planImport } from '../importCards';

export type ImportStatus = 'idle' | 'importing' | 'done' | 'error';

/** Riepilogo dell'import da mostrare all'utente. */
export function importSummary({ added, skipped, unreadable }: ImportPlan): string {
  const parts: string[] = [];
  if (added === 0) parts.push('Nessuna carta nuova da aggiungere.');
  else parts.push(added === 1 ? 'Aggiunta 1 carta.' : `Aggiunte ${added} carte.`);
  if (skipped === 1) parts.push('1 carta era già presente ed è stata saltata.');
  else if (skipped > 1) parts.push(`${skipped} carte erano già presenti e sono state saltate.`);
  if (unreadable === 1) parts.push('1 elemento del file non è leggibile.');
  else if (unreadable > 1) parts.push(`${unreadable} elementi del file non sono leggibili.`);
  return parts.join(' ');
}

/**
 * Import delle carte da un file di export (issue #10): aggiunge solo le carte che mancano per
 * brand e codice, senza modificare né eliminare quelle esistenti.
 */
export function useImportCards() {
  const [status, setStatus] = useState<ImportStatus>('idle');
  const [message, setMessage] = useState<string | null>(null);
  const inFlight = useRef(false);

  const importCards = useCallback(async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    try {
      const text = await pickTextFile();
      if (text === null) return;
      setStatus('importing');
      setMessage(null);
      const incoming = parseImportFile(text);
      // Calcolo e scrittura senza await in mezzo: nessuna modifica concorrente va persa.
      const { customBrands, cards, addImported } = useCardsStore.getState();
      const plan = planImport({ customBrands, cards }, incoming, new Date(), createId);
      if (plan.added > 0) addImported(plan.toAdd);
      setStatus('done');
      setMessage(importSummary(plan));
    } catch (error) {
      setStatus('error');
      setMessage(
        error instanceof ImportFileError
          ? error.message
          : 'Non è stato possibile leggere il file. Riprova.',
      );
    } finally {
      inFlight.current = false;
    }
  }, []);

  return { status, message, importCards };
}
