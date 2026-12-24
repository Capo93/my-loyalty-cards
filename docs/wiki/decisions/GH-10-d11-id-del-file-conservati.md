---
title: D11 — Carte importate con id e date del file
type: decision
status: draft
sources: [GH-10]
created: 2026-12-24
updated: 2026-12-24
tags: [decisione, GH-10, import]
description: Le carte importate mantengono id e updatedAt del file; id nuovo solo se l'id è già di un'altra carta locale, updatedAt nuovo se la carta era stata eliminata qui.
---

# D11 — Carte importate con id e date del file

Decisione presa durante [[GH-10-export-carte]] · decisa da: derivata, rivista dopo la self-review

## Context
La prima versione dava un id nuovo e `updatedAt` = adesso a ogni carta importata, per evitare che un tombstone la facesse sparire. La self-review ha mostrato due cose. Primo: con `updatedAt` recente la carta vince comunque sul tombstone. Secondo: gli id nuovi creano doppioni. Su un telefono nuovo, importando il file prima della prima sync, `mergeData` (che unisce per id) tiene sia le copie sia gli originali del cloud.

## Decision
- Di norma la carta mantiene id, `createdAt` e `updatedAt` del file, e la sync la riconosce come la stessa carta del cloud (vince la versione più recente).
- Se l'id è già di un'altra carta locale (brand o codice diversi): id nuovo e `updatedAt` = adesso.
- Se l'id ha un tombstone locale (l'utente l'aveva eliminata qui): stesso id e `updatedAt` = adesso, perché reimportarla è voluto.

## Rationale
L'import non deve mai produrre doppioni, nemmeno dopo la sync.

## Alternatives
- Id nuovi per tutte (prima versione): doppioni con la sync.
- Deduplicare per brand e codice in `mergeData`: più invasivo, cambia il sync.

## Consequences
Se una carta è stata eliminata su un altro dispositivo dopo l'export, e il tombstone è solo nel cloud, la carta importata sparisce alla sync: vale l'eliminazione più recente. Test: `importCards.test.ts` (collisione, tombstone, `mergeData` senza doppioni).
