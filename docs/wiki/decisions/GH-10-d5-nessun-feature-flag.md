---
title: D5 — Nessun feature flag
type: decision
status: draft
sources: [GH-10]
created: 2026-12-24
updated: 2026-12-24
tags: [decisione, GH-10, export]
description: L'export entra senza feature flag.
---

# D5 — Nessun feature flag

Decisione presa durante [[GH-10-export-carte]] · decisa da: derivata

## Context
Il progetto non usa feature flag ([[GH-1-d5-nessun-feature-flag]]).

## Decision
Nessun flag: la funzione è additiva e legge soltanto i dati, senza modificarli.

## Rationale
Un flag non riduce il rischio di una funzione che non scrive dati.

## Alternatives
- Flag per nascondere la sezione: non c'è un'infrastruttura per i flag.

## Consequences
La sezione è visibile appena la PR entra in `develop`.
