---
title: D2 — Branch in pila su GH-4
type: decision
status: draft
sources: [GH-3]
created: 2026-12-14
updated: 2026-12-14
tags: [decisione, GH-3, sync]
description: Il branch di #3 parte da feat/4-catalogo-brand e la PR punta a quel branch.
---

# D2 — Branch in pila su GH-4

Decisione presa durante [[GH-3-sync-cloud]] · decisa da: derivata

## Context
#3 e #4 toccano lo stesso store e gli stessi schemi ([[GH-4-d3-ordine-e-branch-in-pila]]).

## Decision
`feat/3-sync-cloud` parte da `feat/4-catalogo-brand`, draft PR #6 verso quel branch.

## Rationale
Si evitano conflitti sullo store e la PR mostra solo le modifiche della sync.

## Alternatives
- Branch da `develop`: conflitti certi su `useCardsStore.ts` e `schemas.ts`.

## Consequences
Quando #4 entra in `develop`, la PR #6 va ripuntata su `develop`.
