---
title: D2 — Scorciatoia nuova carta solo con carta singola
type: decision
status: draft
sources: [GH-8]
created: 2026-12-19
updated: 2026-12-19
tags: [decisione, GH-8]
description: Il bottone Aggiungi un'altra carta compare nella sovraimpressione solo se il brand ha una carta.
---

# D2 — Scorciatoia nuova carta solo con carta singola

Decisione presa durante [[GH-8-testflight-logo-brand]] · decisa da: utente (richiesta: «dentro ad una carta se singola»)

## Context
Con una sola carta la Home apre la sovraimpressione e salta il dettaglio brand, dove c'è il +.

## Decision
Bottone secondario sopra Modifica/Elimina, che apre `/add?brandId=` (passo 1c, brand fisso).

## Rationale
È il solo caso in cui l'utente non vede il + del dettaglio brand; altrove l'azione sarebbe un doppione.

## Alternatives
- Mostrarlo sempre: con più carte l'utente arriva dal dettaglio brand, che ha già la stessa azione.

## Consequences
La sovraimpressione con più carte resta invariata.
