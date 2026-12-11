import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { storage } from '@/services/storage';
import { createId, monogram } from '@/utils/text';

import { findSwatch, SAMPLE_BRANDS } from '../catalog';
import { brandNameSchema, persistedCardsSchema } from '../schemas';
import type { Brand, CardPatch, LoyaltyCard, NewCardInput } from '../types';

interface CardsState {
  brands: Brand[];
  cards: LoyaltyCard[];
  /** Salva una carta; se il brand è nuovo lo crea. Restituisce la carta creata. */
  addCard: (input: NewCardInput) => LoyaltyCard;
  updateCard: (id: string, patch: CardPatch) => void;
  deleteCard: (id: string) => void;
}

export const CARDS_STORAGE_KEY = 'my-loyalty-cards/cards';

const initialData = { brands: [...SAMPLE_BRANDS], cards: [] as LoyaltyCard[] };

export const useCardsStore = create<CardsState>()(
  persist(
    (set, get) => ({
      ...initialData,

      addCard: ({ brand: choice, alias, number, format }) => {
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
          const brand: Brand = {
            id: `custom-${createId()}`,
            name,
            monogram: monogram(name),
            color: swatch.color,
            onColor: swatch.onColor,
          };
          brandId = brand.id;
          set({ brands: [...brands, brand] });
        }
        const card: LoyaltyCard = {
          id: createId(),
          brandId,
          alias: alias.trim(),
          number: number.trim(),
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
              ? {
                  ...c,
                  ...patch,
                  alias: (patch.alias ?? c.alias).trim(),
                  number: (patch.number ?? c.number).trim(),
                }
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
        const parsed = persistedCardsSchema.safeParse(persisted);
        if (!parsed.success) return current;
        const known = new Set(parsed.data.brands.map((b) => b.id));
        const missingSamples = SAMPLE_BRANDS.filter((b) => !known.has(b.id));
        return {
          ...current,
          brands: [...parsed.data.brands, ...missingSamples],
          cards: parsed.data.cards.filter((c) => known.has(c.brandId)),
        };
      },
    },
  ),
);
