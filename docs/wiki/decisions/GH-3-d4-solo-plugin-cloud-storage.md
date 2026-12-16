---
title: D4 — Solo il config plugin di react-native-cloud-storage
type: decision
status: draft
sources: [GH-3]
created: 2026-12-14
updated: 2026-12-14
tags: [decisione, GH-3, sync]
description: In app.json c'è solo il plugin di react-native-cloud-storage; quello di google-signin non serve.
---

# D4 — Solo il config plugin di react-native-cloud-storage

Decisione presa durante [[GH-3-sync-cloud]] · decisa da: derivata

## Context
Il plugin di `@react-native-google-signin` senza opzioni (senza Firebase) chiede `iosUrlScheme` e rompe il prebuild. Su Android il login funziona senza plugin.

## Decision
Solo il plugin `react-native-cloud-storage`, che al prebuild richiede `ios.bundleIdentifier` (a carico dello sviluppatore: le sezioni `ios`/`android` di `app.json` non si toccano).

## Rationale
Google Sign-In serve solo su Android, dove la configurazione passa dal client OAuth e non dal plugin.

## Alternatives
- Plugin google-signin con `iosUrlScheme` fittizio: configurazione falsa, scartato.

## Consequences
Se in futuro si userà Drive anche su iOS servirà il plugin con lo schema URL reale.
