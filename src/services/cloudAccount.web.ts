/** Web: nessuna sincronizzazione cloud, quindi nessun account da collegare. */
export const DRIVE_APPDATA_SCOPE = 'https://www.googleapis.com/auth/drive.appdata';
export const CLOUD_PROVIDER_LABEL: string | null = null;
export const NEEDS_ACCOUNT_LINK = false;

export class MissingScopeError extends Error {}

export const connectAccount = (): Promise<boolean> => Promise.resolve(false);
export const restoreAccount = (): Promise<boolean> => Promise.resolve(false);
export const disconnectAccount = (): Promise<void> => Promise.resolve();
export const getGoogleAccessToken = (): Promise<string | null> => Promise.resolve(null);
