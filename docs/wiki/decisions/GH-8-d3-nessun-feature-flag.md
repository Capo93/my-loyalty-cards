---
title: D3 — Nessun feature flag
type: decision
status: draft
sources: [GH-8]
created: 2026-12-19
updated: 2026-12-19
tags: [decisione, GH-8]
description: Le modifiche della issue 8 entrano senza feature flag.
---

# D3 — Nessun feature flag

Decisione presa durante [[GH-8-testflight-logo-brand]] · decisa da: derivata

## Context
Le funzionalità visibili richiedono una scelta esplicita sul flag ([[GH-1-d5-nessun-feature-flag]]).

## Decision
Nessun flag: asset statici e un bottone che riusa un flusso esistente.

## Rationale
Nessun dato viene migrato o cancellato e l'azione riusa il flusso di aggiunta già testato.

## Alternatives
- Flag sulla scorciatoia: rischio nullo per i dati, non serve.

## Consequences
Il progetto continua a non avere un sistema di flag.
