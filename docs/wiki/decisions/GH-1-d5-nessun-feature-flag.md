---
title: D5 — Nessun feature flag
type: decision
status: draft
sources: [GH-1]
created: 2026-12-11
updated: 2026-12-11
tags: [decisione, GH-1]
description: Il primo rilascio dell'app non usa feature flag.
---

# D5 — Nessun feature flag

Decisione presa durante [[GH-1-init-progetto]] · decisa da: derivata dalla issue

## Context
Le nuove funzionalità visibili all'utente richiedono una scelta esplicita sul feature flag.

## Decision
Nessun flag: è il primo rilascio dell'app, non c'è un comportamento esistente da proteggere e non esiste un sistema di flag.

## Rationale
Un flag su un'app vuota non riduce alcun rischio e aggiungerebbe infrastruttura senza uso.

## Alternatives
- Introdurre subito un sistema di flag: rinviato finché non ci saranno funzionalità da rilasciare in modo graduale.

## Consequences
Le prossime funzionalità rischiose (es. sincronizzazione iCloud) dovranno rivalutare il bisogno di un flag.
