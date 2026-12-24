---
title: D6 — Nessun feature flag
type: decision
status: draft
sources: [GH-11]
created: 2026-12-24
updated: 2026-12-24
tags: [decisione, GH-11, condivisione]
description: La condivisione entra senza feature flag.
---

# D6 — Nessun feature flag

Decisione presa durante [[GH-11-condivisione-carta]] · decisa da: derivata

## Context
Il progetto non usa feature flag ([[GH-1-d5-nessun-feature-flag]]).

## Decision
Nessun flag: la funzione aggiunge due bottoni e una schermata, e non modifica i dati esistenti.

## Rationale
Un flag non riduce il rischio di una funzione che aggiunge soltanto.

## Alternatives
- Flag per nascondere i bottoni: non c'è un'infrastruttura per i flag.

## Consequences
I bottoni sono visibili appena la PR entra in `develop`.
