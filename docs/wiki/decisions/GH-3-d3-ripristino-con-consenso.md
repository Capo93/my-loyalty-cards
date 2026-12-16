---
title: D3 — Ripristino dopo reinstallazione con consenso
type: decision
status: draft
sources: [GH-3]
created: 2026-12-14
updated: 2026-12-14
tags: [decisione, GH-3, sync]
description: La sync parte spenta; dopo la reinstallazione l'utente la riattiva e le carte vengono ripristinate.
---

# D3 — Ripristino dopo reinstallazione con consenso

Decisione presa durante [[GH-3-sync-cloud]] · decisa da: derivata

## Context
La issue chiede che l'utente ritrovi le carte dopo la reinstallazione. Con la sync accesa di default l'app accederebbe al cloud senza una scelta dell'utente.

## Decision
La sync è spenta di default. Dopo la reinstallazione l'utente la riattiva da Impostazioni: la prima sync scarica `cards.json` e unisce le carte. Se il file non è ancora visibile e il dispositivo è vuoto, non si scrive nulla.

## Rationale
Consenso esplicito (anche in ottica GDPR) e nessun rischio di sovrascrivere il cloud con uno stato vuoto.

## Alternatives
- Sync attiva di default: accesso al cloud senza scelta, scartata.

## Consequences
Il criterio "dopo la reinstallazione l'utente ritrova le carte" richiede un tocco sull'interruttore. Va provato su dispositivo.
