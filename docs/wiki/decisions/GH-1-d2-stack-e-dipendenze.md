---
title: D2 — Stack e dipendenze
type: decision
status: draft
sources: [GH-1]
created: 2026-12-11
updated: 2026-12-11
tags: [decisione, GH-1]
description: Expo SDK 58 con expo-router, zustand + AsyncStorage, zod, react-native-svg + qrcode, expo-camera, expo-brightness e Plus Jakarta Sans; niente TanStack Query.
---

# D2 — Stack e dipendenze

Decisione presa durante [[GH-1-init-progetto]] · decisa da: persona (approvazione esplicita delle dipendenze)

## Context
CLAUDE.md chiede l'ultima versione di React Native e di chiedere prima di aggiungere dipendenze. L'app è solo locale (nessun backend) e deve generare e leggere barcode e QR.

## Decision
Expo SDK 58 (ultima stabile a dicembre 2026), expo-router, zustand con persist su AsyncStorage, zod, react-native-svg + qrcode, encoder EAN-13/Code 128 scritti in TypeScript, expo-camera, expo-brightness, @expo-google-fonts/plus-jakarta-sans. Per i test: jest-expo e @testing-library/react-native. Tutto installato con `npx expo install`.

## Rationale
Ogni libreria è supportata dall'SDK o è JavaScript puro, quindi funziona su web, iOS e Android. expo-camera supporta la scansione anche sul web. Encoder propri per i barcode lineari evitano dipendenze che richiedono il DOM. TanStack Query serve per lo stato server, che qui non esiste.

## Alternatives
- TanStack Query: non serve senza backend.
- Librerie barcode basate sul DOM (es. JsBarcode): non funzionano su nativo.
- Slider della community: sostituito da un componente interno per evitare una dipendenza nativa.

## Consequences
Gli encoder interni vanno mantenuti e testati (lo sono, vedi [[codici-a-barre-e-qr]]). Dettagli in [[architettura-app]].
