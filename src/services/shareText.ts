import { Share } from 'react-native';

/** Esito della condivisione: inviato al pannello, copiato negli appunti (web) o annullato. */
export type ShareTextResult = 'shared' | 'copied' | 'dismissed';

/** Apre il pannello di condivisione del sistema con un messaggio di testo. */
export async function shareText(message: string, title: string): Promise<ShareTextResult> {
  const result = await Share.share({ message }, { dialogTitle: title, subject: title });
  return result.action === Share.dismissedAction ? 'dismissed' : 'shared';
}
