import type { SharedTextFile } from './shareFile';

export type { SharedTextFile };

export class ShareUnavailableError extends Error {}

/**
 * Sul web: Web Share API con il file dove il browser la supporta (es. Safari su iPhone), altrimenti
 * il file si scarica. Se l'utente chiude il pannello non è un errore.
 */
export async function shareTextFile(file: SharedTextFile): Promise<void> {
  if (typeof document === 'undefined') throw new ShareUnavailableError();
  const blob = new Blob([file.content], { type: file.mimeType });
  const shared = new File([blob], file.name, { type: file.mimeType });
  if (typeof navigator.canShare === 'function' && navigator.canShare({ files: [shared] })) {
    try {
      await navigator.share({ files: [shared], title: file.dialogTitle });
      return;
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      // altri errori (es. permesso negato): si ripiega sul download
    }
  }
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
