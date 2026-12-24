import { File } from 'expo-file-system';

/**
 * Tipi accettati dal selettore. Molti file manager Android non riconoscono .json e lo
 * dichiarano come testo o dato generico: se non si accettano anche quelli, il file non si vede.
 */
const JSON_PICKER_TYPES = ['application/json', 'text/plain', 'application/octet-stream'];

/**
 * Apre il selettore di file del sistema e restituisce il testo del file scelto, oppure null se
 * l'utente annulla. Su iOS si legge una copia temporanea: l'originale non viene toccato.
 */
export async function pickTextFile(): Promise<string | null> {
  const picked = await File.pickFileAsync({ mimeTypes: JSON_PICKER_TYPES });
  if (picked.canceled) return null;
  return picked.result.text();
}
