---
title: Convenzioni del codice
type: convention
status: draft
sources: [GH-1]
created: 2026-12-11
updated: 2026-12-11
tags: [convenzioni, typescript, test, accessibilita]
description: Convenzioni osservate nel codice dell'app (struttura per feature, design token, varianti di piattaforma, test, accessibilità) in aggiunta a CLAUDE.md.
---

# Convenzioni del codice

Le regole generali sono in `CLAUDE.md`. Qui ci sono quelle **applicate** nel codice con [[GH-1-init-progetto]]. Architettura: [[architettura-app]].

## Struttura
- Le rotte in `app/` esportano soltanto la schermata (`export default HomeScreen`).
- Un componente per file. I sotto-passi di una schermata diventano file propri (`PickBrandStep`, `FixedBrandStep`, `EditCardForm`).
- Import con alias `@/` per tutto ciò che sta fuori dalla feature; import relativi (`../`) dentro `src/features/cards`.

## Stile
- Valori da `src/theme` (`COLORS`, `SPACING`, `RADII`, `SIZES`, `TYPOGRAPHY`). I colori dei brand vivono nel catalogo (`catalog.ts`), non nel tema.
- Il font si sceglie con `fontFamily` (una famiglia per peso, `FONT_FAMILY`), non con `fontWeight`.

## Stato e dati
- Selettori zustand che restituiscono valori stabili. I valori derivati si calcolano con `useMemo` negli hook (`useCardsData.ts`): un selettore che crea un array nuovo a ogni chiamata causa render in loop con zustand 5.
- I dati esterni (storage, parametri di rotta, codici scansionati) si validano con zod.

## Piattaforme
- Il codice specifico per piattaforma sta in file `.web.ts` sotto `src/services`.
- `Alert.alert` su react-native-web non mostra nulla: le conferme passano da `services/confirm`.

## Accessibilità
- Ogni `Pressable` ha `accessibilityRole` ed etichetta; le icone sono decorative.
- Le scelte esclusive (brand, tinta, formato) usano `radio` con `accessibilityState.checked`.
- Lo slider della luminosità è `adjustable` e supporta le azioni increment/decrement.

## Test
- Testing Library 14: `fireEvent` è **asincrono** e va sempre atteso con `await`. Senza `await` lo stato non si aggiorna e compaiono avvisi di `act()` sovrapposti.
- Per i flussi si usa `renderRouter(TEST_ROUTES, { initialUrl })`, con `TEST_ROUTES` in `src/features/cards/testRoutes.tsx` (le schermate di `app/` senza il layout).
- Lo store si prepara con `resetStore()` e `makeCard()` da `testUtils.ts`.
- ESLint (config Expo con le regole del React Compiler) vieta `setState` sincrono negli effetti e l'accesso a `ref.current` durante il render: si usano `useSyncExternalStore` e `useState(() => valore)`.
