import { z } from 'zod';

import { isCatalogBrandId } from '@/features/cards/catalog';
import { brandSchema, cardSchema, deletedCardsSchema } from '@/features/cards/schemas';
import type { SyncedCardsData } from '@/features/cards/store/useCardsStore';
import type { Brand, DeletedCards, LoyaltyCard } from '@/features/cards/types';

/** Versione del formato di cards.json. Si incrementa solo con modifiche non retrocompatibili. */
export const SNAPSHOT_SCHEMA_VERSION = 1;

/** Dopo questo periodo un tombstone si scarta: un dispositivo offline così a lungo è improbabile. */
export const TOMBSTONE_TTL_DAYS = 180;

/** Contenuto di cards.json nel cloud dell'utente. */
export interface SyncSnapshot extends SyncedCardsData {
  schemaVersion: number;
  updatedAt: string;
}

const envelopeSchema = z.object({
  schemaVersion: z.number().int().positive(),
  updatedAt: z.string(),
  customBrands: z.array(z.unknown()),
  cards: z.array(z.unknown()),
  deletedCards: z.unknown().optional(),
});

export class SnapshotError extends Error {}

/**
 * Legge cards.json scartando i singoli record non validi (come lo storage locale).
 * Un file illeggibile o di una versione futura è un errore: non va sovrascritto.
 */
export function parseSnapshot(text: string): SyncSnapshot {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new SnapshotError('Il file nel cloud non è leggibile.');
  }
  const envelope = envelopeSchema.safeParse(raw);
  if (!envelope.success) throw new SnapshotError('Il file nel cloud non è leggibile.');
  if (envelope.data.schemaVersion > SNAPSHOT_SCHEMA_VERSION) {
    throw new SnapshotError(
      'I dati nel cloud sono stati salvati da una versione più recente dell’app: aggiornala.',
    );
  }
  const pick = <T>(items: unknown[], schema: z.ZodType<T>): T[] =>
    items.flatMap((item) => {
      const result = schema.safeParse(item);
      return result.success ? [result.data] : [];
    });
  const deleted = deletedCardsSchema.safeParse(envelope.data.deletedCards ?? {});
  return {
    schemaVersion: envelope.data.schemaVersion,
    updatedAt: envelope.data.updatedAt,
    customBrands: pick(envelope.data.customBrands, brandSchema),
    cards: pick(envelope.data.cards, cardSchema),
    deletedCards: deleted.success ? deleted.data : {},
  };
}

export function serializeSnapshot(data: SyncedCardsData, now: Date): string {
  const snapshot: SyncSnapshot = {
    schemaVersion: SNAPSHOT_SCHEMA_VERSION,
    updatedAt: now.toISOString(),
    ...normalize(data),
  };
  return JSON.stringify(snapshot);
}

/** Momento dell'ultima modifica di una carta: i dati della v1 hanno solo createdAt. */
export function cardTime(card: LoyaltyCard): string {
  return card.updatedAt ?? card.createdAt;
}

function later(a: string, b: string): boolean {
  return Date.parse(a) > Date.parse(b);
}

/** Ordine stabile, così due unioni uguali producono lo stesso JSON. */
function normalize(data: SyncedCardsData): SyncedCardsData {
  const deletedCards: DeletedCards = {};
  for (const id of Object.keys(data.deletedCards).sort()) {
    deletedCards[id] = data.deletedCards[id] as string;
  }
  return {
    customBrands: [...data.customBrands].sort((a, b) => a.id.localeCompare(b.id)),
    cards: [...data.cards].sort(
      (a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id),
    ),
    deletedCards,
  };
}

/** JSON con le chiavi ordinate: l'ordine delle chiavi (es. dopo zod) non conta. */
function canonical(value: unknown): string {
  return JSON.stringify(value, (_key, v: unknown) =>
    v && typeof v === 'object' && !Array.isArray(v)
      ? Object.fromEntries(Object.entries(v).sort(([x], [y]) => x.localeCompare(y)))
      : v,
  );
}

export function sameData(a: SyncedCardsData, b: SyncedCardsData): boolean {
  return canonical(normalize(a)) === canonical(normalize(b));
}

/**
 * Unisce i dati locali e quelli del cloud (issue #3):
 * - carte: per ogni id vince la versione con l'updatedAt più recente (a parità, la locale);
 *   una carta eliminata resta eliminata se il tombstone è più recente della sua ultima modifica;
 * - brand dell'utente: unione per id (a parità, il locale); le carte di brand sconosciuti si scartano;
 * - tombstone: unione con la data più recente, scartati dopo TOMBSTONE_TTL_DAYS.
 */
export function mergeData(
  local: SyncedCardsData,
  remote: SyncedCardsData | null,
  now: Date,
): SyncedCardsData {
  if (!remote) return normalize(local);

  const brands = new Map<string, Brand>();
  for (const b of [...remote.customBrands, ...local.customBrands]) {
    if (!isCatalogBrandId(b.id)) brands.set(b.id, b);
  }

  const cutoff = now.getTime() - TOMBSTONE_TTL_DAYS * 24 * 60 * 60 * 1000;
  const deletedCards: DeletedCards = {};
  for (const source of [remote.deletedCards, local.deletedCards]) {
    for (const [id, at] of Object.entries(source)) {
      if (Date.parse(at) < cutoff) continue;
      const current = deletedCards[id];
      if (!current || later(at, current)) deletedCards[id] = at;
    }
  }

  const cards = new Map<string, LoyaltyCard>();
  for (const c of remote.cards) cards.set(c.id, c);
  for (const c of local.cards) {
    const other = cards.get(c.id);
    if (!other || !later(cardTime(other), cardTime(c))) cards.set(c.id, c);
  }

  const kept = [...cards.values()].filter((c) => {
    const deletedAt = deletedCards[c.id];
    if (deletedAt && !later(cardTime(c), deletedAt)) return false;
    return isCatalogBrandId(c.brandId) || brands.has(c.brandId);
  });

  return normalize({ customBrands: [...brands.values()], cards: kept, deletedCards });
}
