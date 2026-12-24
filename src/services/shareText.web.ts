import * as Clipboard from 'expo-clipboard';

import type { ShareTextResult } from './shareText';

export type { ShareTextResult };

/**
 * Sul web: Web Share API dove c'è (es. Safari su iPhone), altrimenti il messaggio si copia negli
 * appunti. Chiudere il pannello non è un errore.
 */
export async function shareText(message: string, title: string): Promise<ShareTextResult> {
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({ text: message, title });
      return 'shared';
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return 'dismissed';
      // altri errori (es. permesso negato): si ripiega sugli appunti
    }
  }
  if (!(await Clipboard.setStringAsync(message)))
    throw new Error('Copia negli appunti non riuscita');
  return 'copied';
}
