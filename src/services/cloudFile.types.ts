/** File nella cartella dati privata dell'app sul cloud dell'utente (cloudFile.ts / .web.ts). */
export interface CloudFileStore {
  isAvailable(): Promise<boolean>;
  read(): Promise<string | null>;
  write(content: string): Promise<void>;
  remove(): Promise<void>;
}
