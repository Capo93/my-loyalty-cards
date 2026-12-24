import { File } from 'expo-file-system';
import { Platform } from 'react-native';

/**
 * Tipi accettati dal selettore. Molti file manager Android non riconoscono .json e lo dichiarano
 * come testo o dato generico: se non si accettano anche quelli, il file non si vede. Su iOS .json
 * è riconosciuto, e octet-stream (public.data) lascerebbe scegliere qualunque file.
 */
const JSON_PICKER_TYPES = Platform.select({
  ios: ['application/json'],
  default: ['application/json', 'text/plain', 'application/octet-stream'],
});

/** Il file scelto supera la dimensione massima indicata. */
export class FileTooLargeError extends Error {}

/**
 * Apre il selettore di file del sistema e restituisce il testo del file scelto, oppure null se
 * l'utente annulla. Un file più grande di `maxBytes` non viene letto (FileTooLargeError). Su iOS si legge una copia temporanea: l'originale non viene toccato.
 * Nota: expo-file-system 58 restituisce "annullato" anche per gli errori del selettore.
 */
export async function pickTextFile(maxBytes: number): Promise<string | null> {
  const picked = await File.pickFileAsync({ mimeTypes: JSON_PICKER_TYPES });
  if (picked.canceled) return null;
  if (picked.result.size > maxBytes) throw new FileTooLargeError();
  return picked.result.text();
}
