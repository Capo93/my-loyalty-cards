export class FileTooLargeError extends Error {}

/**
 * Sul web expo-file-system non ha il selettore: si usa un input file nascosto. Restituisce il
 * testo del file scelto, oppure null se l'utente chiude la finestra (evento `cancel`).
 */
export function pickTextFile(maxBytes: number): Promise<string | null> {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.addEventListener('change', () => {
      const file = input.files?.[0];
      if (!file) {
        resolve(null);
        return;
      }
      if (file.size > maxBytes) {
        reject(new FileTooLargeError());
        return;
      }
      file.text().then(resolve, reject);
    });
    input.addEventListener('cancel', () => resolve(null));
    input.click();
  });
}
