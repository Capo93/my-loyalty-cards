---
title: D3 — #4 prima, #3 in pila
type: decision
status: draft
sources: [GH-4]
created: 2026-12-14
updated: 2026-12-14
tags: [decisione, GH-4]
description: La issue #4 parte da develop; la #3 parte dal branch di #4 e la sua PR punta a quel branch.
---

# D3 — #4 prima, #3 in pila

Decisione presa durante [[GH-4-catalogo-brand]] · decisa da: derivata (minimizza i conflitti)

## Context
Le issue #3 e #4 toccano entrambe il modello dei dati e lo store delle carte.

## Decision
Branch `feat/4-catalogo-brand` da `develop`, PR verso `develop`. Branch `feat/3-sync-cloud` da `feat/4-catalogo-brand`, PR verso quel branch.

## Rationale
Due branch paralleli avrebbero modificato le stesse righe di `useCardsStore.ts` e `schemas.ts`.

## Alternatives
- Due branch indipendenti da `develop`: conflitti certi sullo store.

## Consequences
La PR di #3 si rivede dopo quella di #4. Quando #4 entra in `develop`, la PR di #3 va ripuntata su `develop`.
