---
title: D1 — Fonti del catalogo senza chiavi
type: decision
status: draft
sources: [GH-4]
created: 2026-12-14
updated: 2026-12-14
tags: [decisione, GH-4]
description: Il catalogo usa name-suggestion-index, Wikidata e Commons; Brandfetch e Logo.dev solo con variabili d'ambiente facoltative.
---

# D1 — Fonti del catalogo senza chiavi

Decisione presa durante [[GH-4-catalogo-brand]] · decisa da: persona (Nicola Capovilla)

## Context
La issue elenca cinque fonti. Brandfetch e Logo.dev richiedono un client ID o un token.

## Decision
Fonti di base senza chiavi: name-suggestion-index (filtro `it`), la lista seed della issue, Wikidata e Wikimedia Commons. Brandfetch (`BRANDFETCH_CLIENT_ID`) e Logo.dev (`LOGO_DEV_TOKEN`) si attivano solo se le variabili sono in `.env`, che non si committa.

## Rationale
Lo script deve girare per chiunque cloni il repository, senza account esterni, e nessun segreto deve finire nel repository.

## Alternatives
- Brandfetch e Logo.dev sempre attivi: richiederebbero chiavi per ogni esecuzione.
- Controllo manuale dei loghi: rinviato, il report elenca i brand senza logo.

## Consequences
Senza le chiavi la copertura dei loghi dipende solo da Commons. Il report del catalogo indica i loghi mancanti e i colori stimati.
