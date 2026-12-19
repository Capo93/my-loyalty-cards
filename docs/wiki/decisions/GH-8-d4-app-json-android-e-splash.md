---
title: D4 — app.json: colore adaptive icon e splash configurata
type: decision
status: draft
sources: [GH-8]
created: 2026-12-19
updated: 2026-12-19
tags: [decisione, GH-8]
description: Modificati android.adaptiveIcon.backgroundColor e la configurazione del plugin expo-splash-screen.
---

# D4 — app.json: colore adaptive icon e splash configurata

Decisione presa durante [[GH-8-testflight-logo-brand]] · decisa da: utente (richiesta esplicita degli asset Android)

## Context
CLAUDE.md vieta di toccare la sezione android di app.json senza richiesta; l'utente ha chiesto di impostare gli asset iOS e Android.

## Decision
`backgroundColor` dell'adaptive icon a `#1F5BE6`. Plugin `expo-splash-screen` con `image`, `imageWidth` 280, `resizeMode` contain e sfondo blu. La sezione `ios` non è toccata.

## Rationale
Il colore di sfondo e la splash devono essere coerenti con il nuovo logo; la richiesta dell'utente supera la regola generale di CLAUDE.md.

## Alternatives
- Cambiare solo i PNG lasciando il colore azzurro del template: incoerente con il background blu.

## Consequences
La cartella `ios/` locale va rigenerata con prebuild perché icone e splash entrino nella build.
