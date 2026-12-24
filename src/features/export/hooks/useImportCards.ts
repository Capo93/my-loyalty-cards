import { useCallback, useRef, useState } from 'react';

import { useCardsStore } from '@/features/cards/store/useCardsStore';
import { FileTooLargeError, pickTextFile } from '@/services/pickFile';
import { createId } from '@/utils/text';

import {
  ImportFileError,
  type ImportPlan,
  MAX_IMPORT_BYTES,
  parseImportFile,
  planImport,
} from '../importCards';

export type ImportStatus = 'idle' | 'importing' | 'done' | 'error';

/** Riepilogo dell'import da mostrare all'utente. */
export function importSummary({ added, skipped, repeated, unreadable }: ImportPlan): string {
  const parts: string[] = [];
  if (added === 0) parts.push('Nessuna carta nuova da aggiungere.');
  else parts.push(added === 1 ? 'Aggiunta 1 carta.' : `Aggiunte ${added} carte.`);
  if (skipped === 1) parts.push('1 carta era già presente ed è stata saltata.');
  else if (skipped > 1) parts.push(`${skipped} carte erano già presenti e sono state saltate.`);
  if (repeated === 1) parts.push('1 carta era ripetuta nel file.');
  else if (repeated > 1) parts.push(`${repeated} carte erano ripetute nel file.`);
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
    // La guardia copre solo la lettura del file: se il selettore non risponde (sul web alcuni
    // browser non segnalano la chiusura), il bottone non resta bloccato.
    let text: string | null;
    try {
      text = await pickTextFile(MAX_IMPORT_BYTES);
    } catch (error) {
      setStatus('error');
      setMessage(
        error instanceof FileTooLargeError
          ? 'Il file è troppo grande per essere un export delle carte.'
          : 'Non è stato possibile leggere il file. Riprova.',
      );
      return;
    }
    if (text === null || inFlight.current) return;
    inFlight.current = true;
    try {
      setStatus('importing');
      setMessage(null);
      const incoming = parseImportFile(text);
      // Calcolo e scrittura senza await in mezzo: nessuna modifica concorrente va persa.
      const { customBrands, cards, deletedCards, addImported } = useCardsStore.getState();
      const plan = planImport(
        { customBrands, cards, deletedCards },
        incoming,
        new Date(),
        createId,
      );
      if (plan.added > 0) addImported(plan.toAdd);
      setStatus('done');
      setMessage(importSummary(plan));
    } catch (error) {
      setStatus('error');
      setMessage(
        error instanceof ImportFileError
          ? error.message
          : 'Non è stato possibile importare le carte. Riprova.',
      );
    } finally {
      inFlight.current = false;
    }
  }, []);

  return { status, message, importCards };
}
