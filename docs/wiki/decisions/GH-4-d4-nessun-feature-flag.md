---
title: D4 — Nessun feature flag per il catalogo
type: decision
status: draft
sources: [GH-4]
created: 2026-12-14
updated: 2026-12-14
tags: [decisione, GH-4]
description: Il catalogo entra senza feature flag.
---

# D4 — Nessun feature flag per il catalogo

Decisione presa durante [[GH-4-catalogo-brand]] · decisa da: derivata

## Context
Le nuove funzionalità visibili richiedono una scelta esplicita sul flag ([[GH-1-d5-nessun-feature-flag]]).

## Decision
Nessun flag: il catalogo sostituisce i brand di esempio senza toccare carte e brand creati dall'utente.

## Rationale
La migrazione v1 → v2 conserva i brand usati da una carta, e una carta con un brand sconosciuto resta visibile con un brand segnaposto: non c'è un rischio per i dati da limitare con un flag.

## Alternatives
- Flag per mostrare o no i loghi: non serve, la sigla resta come ripiego.

## Consequences
Il progetto continua a non avere un sistema di flag.
