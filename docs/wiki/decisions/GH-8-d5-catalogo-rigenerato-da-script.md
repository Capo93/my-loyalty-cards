---
title: D5 — Catalogo rigenerato dallo script, non a mano
type: decision
status: draft
sources: [GH-8]
created: 2026-12-19
updated: 2026-12-19
tags: [decisione, GH-8]
description: I loghi caricati entrano nel catalogo rilanciando npm run brands:build sulla cache.
---

# D5 — Catalogo rigenerato dallo script, non a mano

Decisione presa durante [[GH-8-testflight-logo-brand]] · decisa da: derivata

## Context
Un run dello script aveva scaricato i loghi in `assets/brands/` ma si era interrotto prima di scrivere `brands.json` e `brandLogos.generated.ts`.

## Decision
Rilanciato `npm run brands:build` sulla cache di `scripts/.cache/`, dopo una copia di backup dei loghi: lo script cancella i loghi non più usati quando il run è completo.

## Rationale
Lo script è l'unica fonte dei file del catalogo: rilanciarlo mantiene id stabili, fonti e licenze allineati.

## Alternatives
- Modificare a mano i file generati: vietato, e i file non resterebbero allineati a `brands.sources.json`.

## Consequences
142 loghi; id invariati; licenze e autori dei loghi tracciati in `brands.sources.json`.
