---
title: D5 — Stesse regole dell'import GH-10
type: decision
status: draft
sources: [GH-11]
created: 2026-12-24
updated: 2026-12-24
tags: [decisione, GH-11, condivisione]
description: La carta incollata si aggiunge con planImport: brand per id poi per nome, nessun doppione per brand e codice.
---

# D5 — Stesse regole dell'import GH-10

Decisione presa durante [[GH-11-condivisione-carta]] · decisa da: derivata

## Context
L'import della #10 ha già le regole per aggiungere carte da fuori senza doppioni ([[GH-10-d7-brand-per-id-poi-per-nome]], [[GH-10-d8-codice-senza-spazi]]).

## Decision
`sharedCardData` trasforma il messaggio nel formato di `planImport`, con un id nuovo per la carta (quello di chi condivide appartiene ai suoi dati). `ImportPlan.brandIds` dà all'anteprima il brand locale anche quando la carta c'è già.

## Rationale
Una sola logica per le carte che arrivano da fuori, già testata.

## Alternatives
- Usare `addCard` dello store: non riconosce i brand per nome e non evita i doppioni.

## Consequences
Le modifiche future alle regole dell'import valgono anche per la condivisione.
