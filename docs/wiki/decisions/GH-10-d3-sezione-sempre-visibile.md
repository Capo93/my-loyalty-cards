---
title: D3 — Sezione Export sempre visibile
type: decision
status: draft
sources: [GH-10]
created: 2026-12-24
updated: 2026-12-24
tags: [decisione, GH-10, export]
description: La sezione Export carte compare su tutte le piattaforme, anche sul web e con la sync spenta; il bottone è disattivato senza carte.
---

# D3 — Sezione Export sempre visibile

Decisione presa durante [[GH-10-export-carte]] · decisa da: utente (human:Capo93)

## Context
La issue parla di "sezione cloud", ma l'export non dipende dal cloud. Sul web la sync non c'è e "Elimina dati dal cloud" non compare.

## Decision
La sezione sta sempre tra Sincronizzazione ed "Elimina dati dal cloud". Senza carte il bottone è disattivato e il testo lo spiega.

## Rationale
Avere una copia delle proprie carte è utile proprio quando non c'è il cloud.

## Alternatives
- Solo dove c'è la sync (iPhone e Android).

## Consequences
Anche sul web si può scaricare una copia delle carte salvate nel browser.
