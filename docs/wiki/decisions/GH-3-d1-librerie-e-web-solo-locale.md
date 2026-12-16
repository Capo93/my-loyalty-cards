---
title: D1 — Librerie della issue, web solo locale
type: decision
status: draft
sources: [GH-3]
created: 2026-12-14
updated: 2026-12-14
tags: [decisione, GH-3, sync]
description: Sync con react-native-cloud-storage e google-signin, offline-first; sul web niente sync.
---

# D1 — Librerie della issue, web solo locale

Decisione presa durante [[GH-3-sync-cloud]] · decisa da: persona (Nicola Capovilla)

## Context
La issue indica `react-native-cloud-storage` (iCloud su iOS, Drive via REST) e `@react-native-google-signin` per il token Drive su Android. Il web, banco di prova del progetto, non ha un login Google configurato.

## Decision
Librerie della issue, installate con `npx expo install`, isolate dietro `src/services/cloudFile` e `cloudAccount` con stub `.web.ts`. Sync offline-first. Sul web la sync è disattivata e le Impostazioni lo spiegano. Client OAuth, container iCloud e `ios.bundleIdentifier` li configura lo sviluppatore (`EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`).

## Rationale
Le librerie suggerite coprono le due piattaforme con un'unica API. Gli stub tengono il bundle web senza moduli nativi, come chiede [[convenzioni-codice]].

## Alternatives
- Drive anche sul web: richiede un client OAuth web e un flusso di login dedicato, rinviato.
- CloudKit diretto o API REST scritte a mano: più codice da mantenere.

## Consequences
Le funzioni di sync si verificano solo su dispositivo. Il web resta un banco di prova solo locale.
