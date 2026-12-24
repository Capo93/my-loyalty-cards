---
title: GH-11 — Condivisione di una carta come messaggio da incollare
type: feature
status: draft
sources: [GH-11]
created: 2026-12-24
updated: 2026-12-24
tags: [feature, GH-11, condivisione, share, appunti]
description: Dalla carta aperta si condivide un messaggio di testo con i dati della carta; chi lo riceve lo incolla in Nuova carta e la carta viene aggiunta con le regole dell'import.
---

# GH-11 — Condivisione di una carta come messaggio da incollare

Issue: [Capo93/my-loyalty-cards#11](https://github.com/Capo93/my-loyalty-cards/issues/11) · branch `feat/11-condivisione-carta` · draft PR [#14](https://github.com/Capo93/my-loyalty-cards/pull/14) · report: `implementation-report.md` in questa cartella

## Motivation

Chi usa l'app voleva passare una carta (per esempio quella del supermercato di casa) a un'altra persona, con un semplice passaggio di informazioni e senza collegamenti cloud. Chi la riceve deve ritrovarsela nell'app "in modo semplice".

## Comportamento

- **Condividi**: nella carta aperta (`/card/[cardId]`, raggiungibile dalla Home e dalla vista brand) il bottone "Condividi" apre il pannello di sistema con un messaggio di testo. Sul web usa la Web Share API e, se non c'è, copia il messaggio negli appunti e lo dice.
- **Messaggio**: testo leggibile (brand, codice, istruzioni) seguito dalla riga `lemiecarte:v1:<dati>.`. Nei dati: id, nome e colore del brand, codice e formato; l'alias no ([[GH-11-d4-dati-senza-alias]]). Formato in [[GH-11-d1-messaggio-da-incollare]].
- **Incolla carta condivisa**: in Nuova carta, passo 1, un bottone apre `/add/paste` ([[GH-11-d2-incolla-nel-passo-1]]):
  - "Incolla" legge gli appunti con `expo-clipboard` ([[GH-11-d3-expo-clipboard]]); in alternativa si incolla a mano nel campo;
  - l'anteprima della carta compare appena il testo contiene dati validi;
  - "Aggiungi carta" aggiunge la carta e torna alla Home.
- **Regole**: le stesse dell'import ([[GH-10-export-carte]], [[GH-11-d5-regole-dell-import]]). Il brand si riconosce per id e poi per nome. Se chi riceve ha già una carta con lo stesso brand e lo stesso codice, il bottone è disattivato e la schermata lo dice.
- **Errori**: testo senza dati, dati di una versione più recente, dati incompleti o alterati, appunti vuoti, incolla non consentito su iOS.

## Codice

- `src/features/share/shareCode.ts`: `shareMessage`, `parseShareMessage` (zod), `sharedCardData` (dati per `planImport`).
- `src/features/share/hooks/useShareCard.ts`, `hooks/useSharedCardPaste.ts`, `screens/PasteSharedCardScreen.tsx`; rotta `app/add/paste.tsx`.
- `src/services/shareText.ts` (`Share` di React Native) e `shareText.web.ts` (Web Share API o appunti).
- `CardOverlayScreen` (bottone Condividi), `PickBrandStep` (bottone Incolla carta condivisa), `TextField` (`multiline`), `ImportPlan.brandIds` in `importCards.ts`.

## Decisioni
- [[GH-11-d1-messaggio-da-incollare]]
- [[GH-11-d2-incolla-nel-passo-1]]
- [[GH-11-d3-expo-clipboard]]
- [[GH-11-d4-dati-senza-alias]]
- [[GH-11-d5-regole-dell-import]]
- [[GH-11-d6-nessun-feature-flag]]

## Related
[[GH-10-export-carte]] · [[architettura-app]]
