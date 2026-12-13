import { Platform } from 'react-native';
import { CloudStorage } from 'react-native-cloud-storage';

import { getGoogleAccessToken } from './cloudAccount';
import type { CloudFileStore } from './cloudFile.types';

export type { CloudFileStore };

export const CLOUD_FILE_NAME = 'cards.json';

let instance: CloudStorage | null = null;

/** Creata alla prima richiesta: su iOS interroga il modulo nativo. */
function storage(): CloudStorage {
  instance ??=
    Platform.OS === 'android'
      ? new CloudStorage(undefined, { accessToken: getGoogleAccessToken })
      : new CloudStorage();
  return instance;
}

/**
 * iOS: iCloud Drive, contenitore privato dell'app (scope app_data, account del dispositivo).
 * Android: Google Drive, appDataFolder con scope drive.appdata.
 */
export const cloudFile: CloudFileStore = {
  isAvailable: () => storage().isCloudAvailable(),
  read: async () =>
    (await storage().exists(CLOUD_FILE_NAME)) ? storage().readFile(CLOUD_FILE_NAME) : null,
  write: (content) => storage().writeFile(CLOUD_FILE_NAME, content),
  remove: async () => {
    if (await storage().exists(CLOUD_FILE_NAME)) await storage().unlink(CLOUD_FILE_NAME);
  },
};
