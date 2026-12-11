---
title: D4 — KB del team creata subito, non verificata
type: decision
status: draft
sources: [GH-1]
created: 2026-12-11
updated: 2026-12-11
tags: [decisione, GH-1]
description: La KB locale (docs/kb) viene creata già nel primo rilascio, con contenuti marcati come non verificati.
---

# D4 — KB del team creata subito, non verificata

Decisione presa durante [[GH-1-init-progetto]] · decisa da: persona

## Context
AGENTS.md permette di promuovere alla KB solo contenuti verificati da una persona (skill handoff). La persona ha chiesto di creare comunque la KB insieme alla wiki.

## Decision
Creare `docs/kb` (cartella locale configurata in `.claude/devkit.json`) con le conoscenze riusabili emerse dalla issue #1, tutte marcate come non verificate (`status: draft`, senza `verified`).

## Rationale
Rende subito disponibile la conoscenza riusabile senza dichiararla verificata. Chi legge vede che va rivista.

## Alternatives
- Prima la wiki e la KB solo dopo la revisione umana (flusso standard di handoff): rimandato su richiesta della persona.

## Consequences
Le voci della KB vanno riviste e, solo dopo una conferma esplicita, marcate come verificate.
