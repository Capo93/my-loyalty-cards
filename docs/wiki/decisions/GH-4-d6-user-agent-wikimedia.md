---
title: D6 — User-Agent con contatto per Wikimedia
type: decision
status: draft
sources: [GH-4]
created: 2026-12-14
updated: 2026-12-14
tags: [decisione, GH-4]
description: Lo script si identifica con un contatto preso da BRANDS_UA_CONTACT; niente User-Agent falsi.
---

# D6 — User-Agent con contatto per Wikimedia

Decisione presa durante [[GH-4-catalogo-brand]] · decisa da: derivata (policy Wikimedia)

## Context
`upload.wikimedia.org` risponde 429 con `Retry-After: 600` agli User-Agent senza un contatto, come prevede la policy Wikimedia per i client automatici.

## Decision
Lo User-Agent include il contatto letto da `BRANDS_UA_CONTACT`. Su un blocco lungo lo script non attende: chiude senza i loghi mancanti, conserva quelli già pubblicati e la cache riprende al giro successivo.

## Rationale
Imitare un browser violerebbe la policy e rischierebbe un blocco permanente; attendere 10 minuti per ogni richiesta renderebbe lo script inutilizzabile.

## Alternatives
- User-Agent di un browser: scartato, viola la policy.
- Attesa del `Retry-After`: scartata, troppo lenta.

## Consequences
Senza il contatto il catalogo resta provvisorio (pochi loghi, colori di ripiego). Vedi [[GH-4-d7-contatto-in-env]].
