---
title: D1 — Logo: ventaglio di carte sul blu accent
type: decision
status: draft
sources: [GH-8]
created: 2026-12-19
updated: 2026-12-19
tags: [decisione, GH-8]
description: Il logo dell'app è un ventaglio di tre carte con codice a barre su blu #1F5BE6.
---

# D1 — Logo: ventaglio di carte sul blu accent

Decisione presa durante [[GH-8-testflight-logo-brand]] · decisa da: proposta di Claude, da approvare

## Context
Serviva un logo univoco per TestFlight; la issue non dava indicazioni grafiche.

## Decision
Marchio originale vettoriale in `assets/app-icon/`, colori presi da `COLORS.accent` e dalla palette dell'app; i PNG si rigenerano con `scripts/build-app-icons.sh`.

## Rationale
Il ventaglio richiama la funzione dell'app (più carte in un posto, codice alla cassa) e riusa il blu dell'interfaccia, quindi icona e app restano coerenti.

## Alternatives
- Monogramma con le iniziali: meno parlante del ventaglio di carte.

## Consequences
Se il logo cambia si modificano solo gli SVG e si rilancia lo script. L'approvazione del design spetta all'utente.
