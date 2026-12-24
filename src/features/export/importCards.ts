import { CATALOG_BRANDS, isCatalogBrandId, placeholderBrand } from '@/features/cards/catalog';
import type { SyncedCardsData } from '@/features/cards/store/useCardsStore';
import type { Brand, LoyaltyCard } from '@/features/cards/types';
import { type ParsedSnapshot, parseSnapshot, SnapshotError } from '@/features/sync/snapshot';
import { normalizeForSearch } from '@/utils/text';

type CardsData = Pick<SyncedCardsData, 'customBrands' | 'cards'>;

/** File di import non valido, con un messaggio da mostrare all'utente. */
export class ImportFileError extends Error {}

/**
 * Legge un file di export (formato di cards.json, issue #10). I record non validi si scartano e
 * si contano; un file illeggibile, di una versione futura o senza carte è un errore.
 */
export function parseImportFile(text: string): ParsedSnapshot {
  let parsed: ParsedSnapshot;
  try {
    parsed = parseSnapshot(text);
  } catch (error) {
    if (error instanceof SnapshotError && error.reason === 'newer') {
      throw new ImportFileError(
        'Il file è stato creato da una versione più recente dell’app: aggiornala.',
      );
    }
    throw new ImportFileError('Il file non è un export delle carte o è danneggiato.');
  }
  if (parsed.cards.length === 0) {
    throw new ImportFileError(
      parsed.unreadable > 0 ? 'Nessuna carta del file è leggibile.' : 'Il file non contiene carte.',
    );
  }
  return parsed;
}

export interface ImportPlan {
  /** Brand e carte da aggiungere ai dati locali. */
  toAdd: CardsData;
  added: number;
  /** Carte con brand e codice già presenti (o ripetute nel file): non si toccano. */
  skipped: number;
  unreadable: number;
}

const brandName = (name: string) => normalizeForSearch(name).replace(/\s+/g, ' ');
const cardKey = (brandId: string, number: string) =>
  `${brandId}\u0000${number.replace(/\s+/g, '')}`;

/**
 * Calcola cosa aggiungere importando un file (issue #10):
 * - un brand del file è quello locale con lo stesso id o, se non c'è, con lo stesso nome
 *   (catalogo o brand dell'utente); altrimenti si aggiunge;
 * - una carta con brand e codice (spazi ignorati) già presenti si salta, senza sovrascriverla;
 * - le altre si aggiungono con un id nuovo e updatedAt = now: un id del file potrebbe avere un
 *   tombstone, e la sync la farebbe sparire. createdAt resta quello del file.
 */
export function planImport(
  local: CardsData,
  incoming: Pick<ParsedSnapshot, 'customBrands' | 'cards' | 'unreadable'>,
  now: Date,
  newId: () => string,
): ImportPlan {
  const localIds = new Set(local.customBrands.map((b) => b.id));
  const byName = new Map<string, string>();
  for (const b of [...CATALOG_BRANDS, ...local.customBrands]) {
    if (!byName.has(brandName(b.name))) byName.set(brandName(b.name), b.id);
  }
  // I brand dell'utente vincono sul catalogo a parità di nome: le sue carte usano quelli.
  for (const b of local.customBrands) byName.set(brandName(b.name), b.id);

  const known = (id: string) => isCatalogBrandId(id) || localIds.has(id);
  const newBrands: Brand[] = [];
  const brandMap = new Map<string, string>();
  for (const b of incoming.customBrands) {
    if (brandMap.has(b.id)) continue;
    const match = known(b.id) ? b.id : byName.get(brandName(b.name));
    if (match) {
      brandMap.set(b.id, match);
    } else {
      newBrands.push(b);
      localIds.add(b.id);
      byName.set(brandName(b.name), b.id);
      brandMap.set(b.id, b.id);
    }
  }

  const keys = new Set(local.cards.map((c) => cardKey(c.brandId, c.number)));
  const updatedAt = now.toISOString();
  const cards: LoyaltyCard[] = [];
  let skipped = 0;
  for (const card of incoming.cards) {
    const brandId = brandMap.get(card.brandId) ?? card.brandId;
    if (!known(brandId)) {
      // Brand assente dal file e dal catalogo (es. aggiunto da una versione più recente).
      newBrands.push(placeholderBrand(brandId));
      localIds.add(brandId);
    }
    const key = cardKey(brandId, card.number);
    if (keys.has(key)) {
      skipped += 1;
      continue;
    }
    keys.add(key);
    cards.push({ ...card, id: newId(), brandId, updatedAt });
  }

  const usedBrands = new Set(cards.map((c) => c.brandId));
  return {
    toAdd: { customBrands: newBrands.filter((b) => usedBrands.has(b.id)), cards },
    added: cards.length,
    skipped,
    unreadable: incoming.unreadable,
  };
}
