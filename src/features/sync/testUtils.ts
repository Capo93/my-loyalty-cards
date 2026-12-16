import type { CloudFileStore } from '@/services/cloudFile.types';

interface MemoryCloud {
  available: boolean;
  writes: number;
  content: string | null;
  file: CloudFileStore;
}

/** cards.json in memoria, per provare la sync senza cloud. */
export function createMemoryCloud(initial: string | null = null): MemoryCloud {
  const cloud: MemoryCloud = {
    available: true,
    writes: 0,
    content: initial,
    file: {
      isAvailable: () => Promise.resolve(cloud.available),
      read: () => Promise.resolve(cloud.content),
      write: (value) => {
        cloud.content = value;
        cloud.writes += 1;
        return Promise.resolve();
      },
      remove: () => {
        cloud.content = null;
        return Promise.resolve();
      },
    },
  };
  return cloud;
}
