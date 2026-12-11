---
type: Convention
title: Test di app Expo SDK 58 con Testing Library 14 ed Expo Router
description: Pattern e trappole per i test Jest di app Expo SDK 58 (fireEvent asincrono, renderRouter, mock di AsyncStorage e safe area, regole ESLint del React Compiler).
tags: [expo, react-native, test, jest, project:my-loyalty-cards]
sources:
  - { id: issue, resource: https://github.com/Capo93/my-loyalty-cards/issues/1 }
  - { id: code, resource: https://github.com/Capo93/my-loyalty-cards/tree/feat/1-init-progetto/src/features/cards/screens }
generated: { by: claude-code/devkit-0.2, at: 2026-12-11T21:30:00Z }
status: draft
---

# Test di app Expo SDK 58 con Testing Library 14 ed Expo Router

> Non verificato: generato da un agente durante la issue #1 e non ancora rivisto da una persona.

## Regole
- **`fireEvent` è asincrono** in `@testing-library/react-native` 14 (restituisce una `Promise`). Ogni chiamata va attesa (`await fireEvent.press(...)`). Senza `await` lo stato non si aggiorna nel test e compaiono avvisi "overlapping act() calls".[^code]
- Per i flussi di navigazione: `renderRouter(routes, { initialUrl })` di `expo-router/testing-library`. Conviene passare una mappa di rotte con le schermate reali senza il layout radice, che carica font e splash.[^code]
- Mock da registrare in `jest.setup.ts` (`setupFilesAfterEnv`):
  - `@react-native-async-storage/async-storage/jest/async-storage-mock`
  - `react-native-safe-area-context/jest/mock` (nella factory serve `require()`: disattivare la regola `no-require-imports` con un commento che spiega perché).
- Gli store zustand persistiti si testano con `useStore.persist.rehydrate()` dopo aver scritto il JSON nel mock di AsyncStorage.

## ESLint (eslint-config-expo, SDK 58)
La config include le regole del React Compiler:
- niente `setState` sincrono dentro `useEffect`: per sorgenti esterne usare `useSyncExternalStore`;
- niente lettura di `ref.current` durante il render: per valori creati una volta (es. `Animated.Value`) usare `useState(() => new Animated.Value(0))`.

## zustand 5
Un selettore che restituisce un array o un oggetto nuovo a ogni chiamata (`s => s.cards.filter(...)`) causa render in loop. Selezionare lo stato grezzo e derivare con `useMemo`.

[^issue]: Issue #1, Init progetto
[^code]: Codice e test del branch feat/1-init-progetto
