---
title: D5 — expo-image e svgo
type: decision
status: draft
sources: [GH-4]
created: 2026-12-14
updated: 2026-12-14
tags: [decisione, GH-4]
description: expo-image mostra i loghi SVG e PNG su tutte le piattaforme; svgo ottimizza gli SVG nello script.
---

# D5 — expo-image e svgo

Decisione presa durante [[GH-4-catalogo-brand]] · decisa da: persona (Nicola Capovilla)

## Context
I loghi di Commons sono quasi sempre SVG; `Image` di React Native non mostra gli SVG su iOS e Android.

## Decision
`expo-image` (dipendenza dell'app, installata con `npx expo install`, plugin in `app.json`) e `svgo` (devDependency usata solo dallo script).

## Rationale
`expo-image` legge SVG e raster con la stessa API su web, iOS e Android. svgo riduce le dimensioni e semplifica i path prima del calcolo del colore dominante.

## Alternatives
- `react-native-svg` con `SvgUri` o `SvgXml`: già presente, ma richiede di caricare il testo dell'SVG a runtime.
- Convertire tutto in PNG: perdita di qualità e file più grandi.

## Consequences
La resa dei loghi su iOS e Android va verificata su dispositivo.
