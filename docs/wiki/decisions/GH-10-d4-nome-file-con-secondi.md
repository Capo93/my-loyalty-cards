---
title: D4 — Nome del file con data e ora fino ai secondi
type: decision
status: draft
sources: [GH-10]
created: 2026-12-24
updated: 2026-12-24
tags: [decisione, GH-10, export]
description: Il file si chiama le-mie-carte-YYYY-MM-DD-HHmmss.json, in ora locale e senza due punti.
---

# D4 — Nome del file con data e ora fino ai secondi

Decisione presa durante [[GH-10-export-carte]] · decisa da: utente (human:Capo93)

## Context
La issue chiede un nome con il timestamp.

## Decision
`le-mie-carte-YYYY-MM-DD-HHmmss.json` con data e ora locali. Niente `:`, che in molti file system non è valido. Con i secondi, due export nello stesso minuto non si sovrascrivono.

## Rationale
Così il nome è leggibile, si ordina per data ed è valido su iOS, Android, Windows e macOS.

## Alternatives
- Solo fino ai minuti.
- ISO in UTC (`…T08-23-30Z`): meno leggibile per l'utente.

## Consequences
Nessuna.
