---
title: D8 — Import: codice confrontato ignorando gli spazi
type: decision
status: draft
sources: [GH-10]
created: 2026-12-24
updated: 2026-12-24
tags: [decisione, GH-10, import]
description: Due carte dello stesso brand con lo stesso codice, a meno degli spazi, sono la stessa carta: l'import la salta.
---

# D8 — Import: codice confrontato ignorando gli spazi

Decisione presa durante [[GH-10-export-carte]] · decisa da: utente (human:Capo93)

## Context
Il numero di una carta può essere scritto con o senza spazi (`4006 3813` / `40063813`).

## Decision
La chiave di confronto è brand + codice senza spazi. Vale anche tra carte dello stesso file: le ripetute si aggiungono una volta sola e si contano a parte nel riepilogo.

## Rationale
Gli spazi non fanno parte del codice letto dalla cassa.

## Alternatives
- Confronto carattere per carattere.

## Consequences
Altre differenze di formattazione (trattini, zeri iniziali) contano: sono codici diversi.
