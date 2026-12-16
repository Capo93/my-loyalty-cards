import { makeCard } from '@/features/cards/testUtils';

import { CloudSyncService } from './CloudSyncService';
import { createMemoryCloud } from './testUtils';

const clock = () => new Date('2026-12-13T10:00:00.000Z');
const empty = { customBrands: [], cards: [], deletedCards: {} };

describe('CloudSyncService', () => {
  it('al primo salvataggio crea cards.json con versione dello schema', async () => {
    const cloud = createMemoryCloud();
    const service = new CloudSyncService(cloud.file, clock);
    const card = makeCard({ brandId: 'esselunga' });
    const result = await service.sync({ ...empty, cards: [card] });
    expect(result).toMatchObject({ changedRemote: true, changedLocal: false });
    expect(JSON.parse(cloud.content!)).toMatchObject({ schemaVersion: 1, cards: [card] });
  });

  it('su un nuovo dispositivo ripristina le carte dal cloud', async () => {
    const cloud = createMemoryCloud();
    const card = makeCard({ brandId: 'esselunga' });
    await new CloudSyncService(cloud.file, clock).save({ ...empty, cards: [card] });
    const result = await new CloudSyncService(cloud.file, clock).sync(empty);
    expect(result.changedLocal).toBe(true);
    expect(result.merged.cards).toEqual([card]);
  });

  it('non riscrive il cloud se non è cambiato nulla', async () => {
    const cloud = createMemoryCloud();
    const service = new CloudSyncService(cloud.file, clock);
    const data = { ...empty, cards: [makeCard({ brandId: 'esselunga' })] };
    await service.sync(data);
    const result = await service.sync(data);
    expect(result).toMatchObject({ changedRemote: false, changedLocal: false });
    expect(cloud.writes).toBe(1);
  });

  it('non sovrascrive un file nel cloud illeggibile', async () => {
    const cloud = createMemoryCloud('{rotto');
    await expect(new CloudSyncService(cloud.file, clock).sync(empty)).rejects.toThrow();
    expect(cloud.content).toBe('{rotto');
  });

  it('load restituisce null senza file; clear lo elimina', async () => {
    const cloud = createMemoryCloud();
    const service = new CloudSyncService(cloud.file, clock);
    expect(await service.load()).toBeNull();
    await service.save(empty);
    await service.clear();
    expect(cloud.content).toBeNull();
  });

  it('senza file nel cloud e senza dati locali non scrive nulla (reinstallazione)', async () => {
    const cloud = createMemoryCloud();
    const result = await new CloudSyncService(cloud.file, clock).sync(empty);
    expect(result).toMatchObject({ changedRemote: false, changedLocal: false });
    expect(cloud.writes).toBe(0);
  });
});
