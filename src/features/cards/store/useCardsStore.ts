import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { storage } from '@/services/storage';
import { createId, monogram } from '@/utils/text';

import { findSwatch, isCatalogBrandId, placeholderBrand } from '../catalog';
import {
  aliasSchema,
  brandNameSchema,
  brandSchema,
  cardNumberSchema,
  cardSchema,
  deletedCardsSchema,
  persistedEnvelopeSchema,
} from '../schemas';
import type { Brand, CardPatch, DeletedCards, LoyaltyCard, NewCardInput } from '../types';
import { useStorageStatus } from './useStorageStatus';

interface CardsState {
  /** Brand creati dall'utente (passo 1b). Quelli del catalogo sono statici, vedi catalog/. */
  customBrands: Brand[];
  cards: LoyaltyCard[];
  /** Tombstone delle carte eliminate, usati dalla sincronizzazione cloud (issue #3). */
  deletedCards: DeletedCards;
  /** Salva una carta; se il brand è nuovo lo crea. Restituisce la carta creata. */
  addCard: (input: NewCardInput) => LoyaltyCard;
  updateCard: (id: string, patch: CardPatch) => void;
  deleteCard: (id: string) => void;
  /** Aggiunge brand e carte importati da un file (già validati e senza doppioni, issue #10). */
  addImported: (data: Pick<SyncedCardsData, 'customBrands' | 'cards'>) => void;
  /** Sostituisce i dati con il risultato di una sincronizzazione (già unito e validato). */
  applySynced: (data: SyncedCardsData) => void;
}

export type SyncedCardsData = Pick<CardsState, 'customBrands' | 'cards' | 'deletedCards'>;

export const CARDS_STORAGE_KEY = 'my-loyalty-cards/cards';

const initialData = {
  customBrands: [] as Brand[],
  cards: [] as LoyaltyCard[],
  deletedCards: {} as DeletedCards,
};

/**
 * Versione 1 (issue #1): `brands` conteneva anche gli 8 brand di esempio. Dalla 2 si salvano solo i
 * brand dell'utente: i brand di esempio restano solo se qualche carta li usa, per non perderla.
 * La validazione dei record resta a `merge`.
 */
export function migrateCardsState(persisted: unknown, version: number): unknown {
  if (version >= 2 || !persisted || typeof persisted !== 'object' || !('brands' in persisted)) {
    return persisted;
  }
  const { brands, cards, ...rest } = persisted as { brands: unknown; cards?: unknown };
  const used = new Set(
    Array.isArray(cards) ? cards.map((c: unknown) => (c as { brandId?: unknown })?.brandId) : [],
  );
  const customBrands = Array.isArray(brands)
    ? brands.filter((b: unknown) => {
        const id = (b as { id?: unknown })?.id;
        return typeof id !== 'string' || id.startsWith('custom-') || used.has(id);
      })
    : brands;
  return { ...rest, cards, customBrands };
}

export const CARDS_BACKUP_KEY = `${CARDS_STORAGE_KEY}/backup`;

/**
 * Copia il dato grezzo su un'unica chiave di backup, solo se non ne esiste già una:
 * la prima copia (la più completa) non viene mai sovrascritta.
 */
async function backupRawData(): Promise<boolean> {
  try {
    const raw = await storage.getItem(CARDS_STORAGE_KEY);
    if (!raw) return false;
    if ((await storage.getItem(CARDS_BACKUP_KEY)) === null) {
      await storage.setItem(CARDS_BACKUP_KEY, raw);
    }
    return true;
  } catch {
    return false;
  }
}

/** Valida record per record: un elemento non valido viene scartato senza perdere gli altri. */
function validItems<T>(
  items: unknown[],
  schema: { safeParse: (v: unknown) => { success: true; data: T } | { success: false } },
): { valid: T[]; dropped: number } {
  const valid: T[] = [];
  for (const item of items) {
    const result = schema.safeParse(item);
    if (result.success) valid.push(result.data);
  }
  return { valid, dropped: items.length - valid.length };
}

export const useCardsStore = create<CardsState>()(
  persist(
    (set, get) => ({
      ...initialData,

      addCard: ({ brand: choice, alias: rawAlias, number: rawNumber, format }) => {
        // Si scrive solo ciò che lo schema di lettura saprà rileggere.
        const alias = aliasSchema.parse(rawAlias);
        const number = cardNumberSchema.parse(rawNumber);
        let brandId: string;
        const customBrands = get().customBrands;
        if (choice.kind === 'existing') {
          const exists =
            isCatalogBrandId(choice.brandId) || customBrands.some((b) => b.id === choice.brandId);
          if (!exists) {
            throw new Error('Brand non trovato');
          }
          brandId = choice.brandId;
        } else {
          const name = brandNameSchema.parse(choice.name);
          const swatch = findSwatch(choice.swatchKey);
          const brand: Brand = brandSchema.parse({
            id: `custom-${createId()}`,
            name,
            monogram: monogram(name),
            color: swatch.color,
            onColor: swatch.onColor,
          });
          brandId = brand.id;
          set({ customBrands: [...customBrands, brand] });
        }
        const now = new Date().toISOString();
        const card: LoyaltyCard = {
          id: createId(),
          brandId,
          alias,
          number,
          format,
          createdAt: now,
          updatedAt: now,
        };
        set({ cards: [...get().cards, card] });
        return card;
      },

      updateCard: (id, patch) =>
        set({
          cards: get().cards.map((c) =>
            c.id === id
              ? cardSchema.parse({
                  ...c,
                  ...patch,
                  alias: aliasSchema.parse(patch.alias ?? c.alias),
                  number: cardNumberSchema.parse(patch.number ?? c.number),
                  updatedAt: new Date().toISOString(),
                })
              : c,
          ),
        }),

      deleteCard: (id) =>
        set({
          cards: get().cards.filter((c) => c.id !== id),
          deletedCards: { ...get().deletedCards, [id]: new Date().toISOString() },
        }),

      addImported: ({ customBrands, cards }) =>
        set({
          customBrands: [...get().customBrands, ...customBrands],
          cards: [...get().cards, ...cards],
        }),

      applySynced: ({ customBrands, cards, deletedCards }) =>
        set({ customBrands, cards, deletedCards }),
    }),
    {
      name: CARDS_STORAGE_KEY,
      version: 2,
      storage: createJSONStorage(() => storage),
      partialize: ({ customBrands, cards, deletedCards }) => ({
        customBrands,
        cards,
        deletedCards,
      }),
      migrate: migrateCardsState,
      // I dati letti dallo storage sono esterni: si validano prima di usarli.
      merge: (persisted, current) => {
        // Primo avvio: nessun dato salvato, niente da segnalare.
        if (persisted === undefined || persisted === null) return current;
        const envelope = persistedEnvelopeSchema.safeParse(persisted);
        if (!envelope.success) {
          useStorageStatus.setState({ status: 'failed' });
          backupRawData().then((saved) => useStorageStatus.setState({ backupSaved: saved }));
          return current;
        }
        const brands = validItems(envelope.data.customBrands, brandSchema);
        // Un brand salvato con lo stesso id di uno del catalogo cede il posto al catalogo.
        const customBrands: Brand[] = brands.valid.filter((b) => !isCatalogBrandId(b.id));
        const customIds = new Set(customBrands.map((b) => b.id));
        const cards = validItems(envelope.data.cards, cardSchema);
        // Una carta valida non si scarta mai per il brand: se il suo brand non esiste più
        // (es. un id uscito dal catalogo) riceve un brand segnaposto e resta all'utente.
        for (const c of cards.valid) {
          if (!isCatalogBrandId(c.brandId) && !customIds.has(c.brandId)) {
            customIds.add(c.brandId);
            customBrands.push(placeholderBrand(c.brandId));
          }
        }
        const kept = cards.valid;
        if (brands.dropped > 0 || cards.dropped > 0) {
          useStorageStatus.setState({ status: 'partial' });
          // Dopo il backup si riscrive lo stato ripulito, così lo scarto non si ripete a ogni avvio.
          backupRawData().then((saved) => {
            useStorageStatus.setState({ backupSaved: saved });
            if (saved) useCardsStore.setState({});
          });
        }
        const deleted = deletedCardsSchema.safeParse(envelope.data.deletedCards ?? {});
        return {
          ...current,
          customBrands,
          cards: kept,
          deletedCards: deleted.success ? deleted.data : {},
        };
      },
      // Lettura fallita (JSON corrotto, storage non accessibile): l'app non deve restare sulla splash.
      // Non si chiama useCardsStore.setState qui: scriverebbe subito sullo storage.
      onRehydrateStorage: () => (_state, error) => {
        if (error) {
          useStorageStatus.setState({ status: 'failed' });
          backupRawData().then((saved) => useStorageStatus.setState({ backupSaved: saved }));
        }
      },
    },
  ),
);
