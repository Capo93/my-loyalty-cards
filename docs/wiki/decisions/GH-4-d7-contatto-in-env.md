---
title: D7 — Il contatto si imposta in .env
type: decision
status: draft
sources: [GH-4]
created: 2026-12-14
updated: 2026-12-14
tags: [decisione, GH-4]
description: Il contatto per lo User-Agent lo inserisce la persona in .env; poi si rilancia lo script.
---

# D7 — Il contatto si imposta in .env

Decisione presa durante [[GH-4-catalogo-brand]] · decisa da: persona (Nicola Capovilla)

## Context
Il contatto (url o email) è un dato personale e va inviato a un servizio esterno.

## Decision
La persona scrive `BRANDS_UA_CONTACT` nel proprio `.env` (non committato); `.env.example` documenta la variabile senza valore.

## Rationale
L'agente non invia dati personali a servizi esterni senza approvazione esplicita, e nessun contatto deve finire nel repository.

## Alternatives
- Contatto scritto nello script: scartato, finirebbe nel repository.

## Consequences
Alla data della PR la variabile non è ancora impostata: i dati del catalogo sono provvisori ([[GH-4-d6-user-agent-wikimedia]]).
