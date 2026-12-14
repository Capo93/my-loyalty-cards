---
title: D2 — Catalogo generato e usato nell'app
type: decision
status: draft
sources: [GH-4]
created: 2026-12-14
updated: 2026-12-14
tags: [decisione, GH-4]
description: Lo script genera il catalogo e l'app lo usa al passo 1, mostrando il logo al posto della sigla.
---

# D2 — Catalogo generato e usato nell'app

Decisione presa durante [[GH-4-catalogo-brand]] · decisa da: persona (Nicola Capovilla)

## Context
La issue chiede il catalogo come dato; resta da decidere se usarlo subito nell'app.

## Decision
Script ripetibile che produce `brands.json`, `brands.sources.json`, `brandLogos.generated.ts` e i loghi in `assets/brands/`. L'app usa il catalogo al passo 1 e mostra il logo dove c'è. Il colore del testo sulla carta si sceglie per contrasto (WCAG AA).

## Rationale
Un catalogo non usato non si può valutare; usandolo nell'app si vedono subito problemi di contrasto e di resa.

## Alternatives
- Solo il catalogo, integrazione in una issue successiva: scartata dalla persona.

## Consequences
I brand di esempio della v1 non sono più nello store: lo store persiste solo i brand creati dall'utente (`customBrands`, versione 2 con migrazione).
