---
title: D2 — Incolla nel passo 1 di Nuova carta
type: decision
status: draft
sources: [GH-11]
created: 2026-12-24
updated: 2026-12-24
tags: [decisione, GH-11, condivisione]
description: Il bottone Incolla carta condivisa sta in cima alla scelta del brand e apre la rotta /add/paste.
---

# D2 — Incolla nel passo 1 di Nuova carta

Decisione presa durante [[GH-11-condivisione-carta]] · decisa da: utente (human:Capo93)

## Context
Serviva un punto d'ingresso per il messaggio ricevuto.

## Decision
Un bottone "Incolla carta condivisa" in `PickBrandStep`, sopra la ricerca, apre `/add/paste` (`PasteSharedCardScreen`), dentro lo stack di aggiunta.

## Rationale
Chi vuole aggiungere una carta parte da Nuova carta: lì trova anche questa strada.

## Alternatives
- Bottone dedicato in Home.

## Consequences
Il passo 1 ha un bottone in più sopra la griglia dei brand.
