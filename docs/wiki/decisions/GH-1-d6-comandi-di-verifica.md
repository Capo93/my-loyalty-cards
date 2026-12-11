---
title: D6 — Comandi di verifica
type: decision
status: draft
sources: [GH-1]
created: 2026-12-11
updated: 2026-12-11
tags: [decisione, GH-1]
description: I comandi di verifica del devkit sono tsc --noEmit, npm run lint e npm test.
---

# D6 — Comandi di verifica

Decisione presa durante [[GH-1-init-progetto]] · decisa da: derivata da CLAUDE.md

## Context
In `.claude/devkit.json` `verify.commands` era vuoto, mentre CLAUDE.md elenca i controlli da superare prima di chiudere un task.

## Decision
`verify.commands = ["npx tsc --noEmit", "npm run lint", "npm test"]`.

## Rationale
Allinea i controlli della consegna a quelli già richiesti da CLAUDE.md, senza inventare nuovi gate.

## Alternatives
- Aggiungere anche `prettier --check` ed `expo-doctor`: utili, ma non richiesti da CLAUDE.md come gate; si possono aggiungere in seguito.

## Consequences
La sezione generata di AGENTS.md riporta ancora "nessuno configurato": va rigenerata con lo script di setup del devkit.
