import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

/** File di testo da condividere con il pannello di sistema. */
export interface SharedTextFile {
  name: string;
  content: string;
  mimeType: string;
  /** Uniform Type Identifier per iOS, es. `public.json`. */
  uti: string;
  /** Titolo del pannello (Android, web). */
  dialogTitle: string;
}

/** La condivisione di file non è disponibile su questo dispositivo o browser. */
export class ShareUnavailableError extends Error {}

/**
 * Scrive il file nella cache dell'app e apre il pannello di condivisione del sistema (salva su
 * File, AirDrop, mail…). Il file resta in cache: il sistema la svuota quando serve.
 */
export async function shareTextFile(file: SharedTextFile): Promise<void> {
  if (!(await Sharing.isAvailableAsync())) throw new ShareUnavailableError();
  const target = new File(Paths.cache, file.name);
  target.create({ overwrite: true });
  // In expo-file-system 58 write() è asincrona: il pannello deve ricevere il file già scritto.
  await target.write(file.content);
  await Sharing.shareAsync(target.uri, {
    mimeType: file.mimeType,
    UTI: file.uti,
    dialogTitle: file.dialogTitle,
  });
}
