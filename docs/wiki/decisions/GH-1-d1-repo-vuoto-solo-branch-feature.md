---
title: D1 — Repo vuoto: solo branch feature
type: decision
status: draft
sources: [GH-1]
created: 2026-12-11
updated: 2026-12-11
tags: [decisione, GH-1]
description: Con il repository vuoto, tutto il lavoro della issue #1 sta su feat/1-init-progetto, senza nessun commit diretto su main.
---

# D1 — Repo vuoto: solo branch feature

Decisione presa durante [[GH-1-init-progetto]] · decisa da: persona (utente del repository)

## Context
Il repository GitHub e quello locale non avevano commit: `main` non esisteva, quindi non si poteva aprire una PR da un branch feature verso main.

## Decision
Nessun commit su `main`. Il branch `feat/1-init-progetto` contiene anche i file di bootstrap (CLAUDE.md, AGENTS.md, .claude/, .devcontainer/) e viene pubblicato da solo. La PR verso main la apre la persona responsabile dopo aver inizializzato `main`.

## Rationale
Rispetta la regola fissa che vieta commit diretti sui branch protetti, anche come eccezione di bootstrap, e lascia a una persona la scelta di come inizializzare main.

## Alternatives
- Commit di bootstrap su main e poi draft PR: scartato perché viola la regola sui branch protetti.
- Solo commit locali: scartato perché il lavoro non sarebbe stato condiviso.

## Consequences
Aggiornamento del 2026-12-11: su richiesta esplicita della persona sono stati creati `main` e `develop` sul commit di bootstrap `8f2e074`, senza nuovi commit su quei branch. `develop` è il branch predefinito e la draft PR [#2](https://github.com/Capo93/my-loyalty-cards/pull/2) punta a `develop`.
