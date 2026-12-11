import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { storage } from '@/services/storage';
import { createId, monogram } from '@/utils/text';

import { findSwatch, SAMPLE_BRANDS } from '../catalog';
import {
  aliasSchema,
  brandNameSchema,
  brandSchema,
  cardNumberSchema,
  cardSchema,
  persistedEnvelopeSchema,
} from '../schemas';
import type { Brand, CardPatch, LoyaltyCard, NewCardInput } from '../types';

interface CardsState {
  brands: Brand[];
  cards: LoyaltyCard[];
  /** true se la lettura dello storage è fallita: l'app parte vuota e lo segnala. */
  hydrationError: boolean;
  /** Salva una carta; se il brand è nuovo lo crea. Restituisce la carta creata. */
  addCard: (input: NewCardInput) => LoyaltyCard;
  updateCard: (id: string, patch: CardPatch) => void;
  deleteCard: (id: string) => void;
}

export const CARDS_STORAGE_KEY = 'my-loyalty-cards/cards';

const initialData = {
  brands: [...SAMPLE_BRANDS],
  cards: [] as LoyaltyCard[],
  hydrationError: false,
};

/** Copia il dato illeggibile su una chiave di backup prima che un salvataggio lo sovrascriva. */
function backupUnreadableData() {
  storage
    .getItem(CARDS_STORAGE_KEY)
    .then((raw) =>
      raw ? storage.setItem(`${CARDS_STORAGE_KEY}/backup-${Date.now()}`, raw) : undefined,
    )
    .catch(() => undefined);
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
        const brands = get().brands;
        if (choice.kind === 'existing') {
          if (!brands.some((b) => b.id === choice.brandId)) {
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
          set({ brands: [...brands, brand] });
        }
        const card: LoyaltyCard = {
          id: createId(),
          brandId,
          alias,
          number,
          format,
          createdAt: new Date().toISOString(),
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
                })
              : c,
          ),
        }),

      deleteCard: (id) => set({ cards: get().cards.filter((c) => c.id !== id) }),
    }),
    {
      name: CARDS_STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => storage),
      partialize: ({ brands, cards }) => ({ brands, cards }),
      // I dati letti dallo storage sono esterni: si validano prima di usarli.
      merge: (persisted, current) => {
        const envelope = persistedEnvelopeSchema.safeParse(persisted);
        if (!envelope.success) {
          backupUnreadableData();
          return { ...current, hydrationError: true };
        }
        const brands = validItems(envelope.data.brands, brandSchema);
        const known = new Set(brands.valid.map((b) => b.id));
        const cards = validItems(envelope.data.cards, cardSchema);
        const kept = cards.valid.filter((c) => known.has(c.brandId));
        if (brands.dropped > 0 || kept.length < envelope.data.cards.length) {
          console.warn(
            `Carte: scartati ${brands.dropped} brand e ${envelope.data.cards.length - kept.length} carte non validi`,
          );
          backupUnreadableData();
        }
        const missingSamples = SAMPLE_BRANDS.filter((b) => !known.has(b.id));
        return { ...current, brands: [...brands.valid, ...missingSamples], cards: kept };
      },
      // Lettura fallita (JSON corrotto, storage non accessibile): l'app non deve restare sulla splash.
      onRehydrateStorage: () => (_state, error) => {
        if (error) {
          backupUnreadableData();
          useCardsStore.setState({ hydrationError: true });
        }
      },
    },
  ),
);
