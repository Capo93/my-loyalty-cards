---
title: D2 — Export nel formato del sync, senza carte eliminate
type: decision
status: draft
sources: [GH-10]
created: 2026-12-24
updated: 2026-12-24
tags: [decisione, GH-10, export]
description: Il file di export usa il formato di cards.json (schemaVersion, updatedAt, brand e carte) senza deletedCards, così il parser del sync lo rilegge.
---

# D2 — Export nel formato del sync, senza carte eliminate

Decisione presa durante [[GH-10-export-carte]] · decisa da: utente (human:Capo93)

## Context
Serviva un formato per il JSON esportato. Il sync ha già un formato versionato con parser validato ([[GH-3-sync-cloud]]).

## Decision
`serializeExport` scrive `schemaVersion` (`SNAPSHOT_SCHEMA_VERSION`), `updatedAt`, `customBrands` e `cards`, ordinati con `normalize` e indentati. Non include `deletedCards`: i tombstone servono solo al merge e non interessano a chi riceve il file. `parseSnapshot` lo rilegge, perché `deletedCards` è facoltativo.

## Rationale
Riusare un formato già versionato e validato evita un secondo formato da mantenere e prepara l'import.

## Alternatives
- Solo un array di carte: più leggibile, ma senza versione e senza i brand creati dall'utente.

## Consequences
Un futuro import può riusare `parseSnapshot` e il merge. Se il formato del sync cambia versione, cambia anche quello dell'export.
