import {
  GoogleSignin,
  isErrorWithCode,
  statusCodes,
} from '@react-native-google-signin/google-signin';
import { Platform } from 'react-native';

/** Unico scope richiesto: la cartella dati privata dell'app su Google Drive. */
export const DRIVE_APPDATA_SCOPE = 'https://www.googleapis.com/auth/drive.appdata';

/** Nome del cloud mostrato all'utente; null dove la sincronizzazione non c'è. */
export const CLOUD_PROVIDER_LABEL: string | null =
  Platform.OS === 'ios' ? 'iCloud' : Platform.OS === 'android' ? 'Google Drive' : null;

/** Su Android serve il login Google; su iOS si usa l'account iCloud del dispositivo. */
export const NEEDS_ACCOUNT_LINK = Platform.OS === 'android';

let configured = false;
function configure() {
  if (configured) return;
  GoogleSignin.configure({
    scopes: [DRIVE_APPDATA_SCOPE],
    // Facoltativo: serve solo se il progetto Google Cloud lo richiede (client OAuth "Web").
    webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || undefined,
  });
  configured = true;
}

/** Collega l'account cloud. false se l'utente annulla. */
export async function connectAccount(): Promise<boolean> {
  if (!NEEDS_ACCOUNT_LINK) return true;
  configure();
  await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
  const result = await GoogleSignin.signIn();
  if (result.type !== 'success') return false;
  // L'utente può accedere ma negare il permesso su Drive nella schermata di consenso.
  if (result.data.scopes.includes(DRIVE_APPDATA_SCOPE)) return true;
  const granted = await GoogleSignin.addScopes({ scopes: [DRIVE_APPDATA_SCOPE] });
  if (granted?.type === 'success' && granted.data.scopes.includes(DRIVE_APPDATA_SCOPE)) return true;
  throw new MissingScopeError();
}

/** Accesso Google riuscito ma senza il permesso drive.appdata. */
export class MissingScopeError extends Error {}

/** Ripristina la sessione salvata senza interazione. false se non c'è. */
export async function restoreAccount(): Promise<boolean> {
  if (!NEEDS_ACCOUNT_LINK) return true;
  configure();
  if (GoogleSignin.getCurrentUser()) return true;
  const result = await GoogleSignin.signInSilently();
  return result.type === 'success';
}

export async function disconnectAccount(): Promise<void> {
  if (!NEEDS_ACCOUNT_LINK) return;
  configure();
  await GoogleSignin.signOut();
}

/** Token per le API di Drive, chiesto da react-native-cloud-storage prima di ogni richiesta. */
export async function getGoogleAccessToken(): Promise<string | null> {
  try {
    if (!(await restoreAccount())) return null;
    return (await GoogleSignin.getTokens()).accessToken;
  } catch (error) {
    if (isErrorWithCode(error) && error.code === statusCodes.SIGN_IN_REQUIRED) return null;
    throw error;
  }
}
