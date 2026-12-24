---
title: D3 — Bottone Incolla con expo-clipboard
type: decision
status: draft
sources: [GH-11]
created: 2026-12-24
updated: 2026-12-24
tags: [decisione, GH-11, condivisione]
description: Per incollare con un tocco si aggiunge expo-clipboard; il campo di testo resta per l'incolla manuale.
---

# D3 — Bottone Incolla con expo-clipboard

Decisione presa durante [[GH-11-condivisione-carta]] · decisa da: utente (human:Capo93)

## Context
Senza una libreria per gli appunti l'utente deve tenere premuto nel campo e scegliere Incolla.

## Decision
`npx expo install expo-clipboard` (~58.0.4, senza config plugin). "Incolla" chiama prima `hasStringAsync`, che non chiede il permesso, e poi `getStringAsync`. Se gli appunti hanno testo ma la lettura restituisce vuoto, su iOS l'utente ha negato "Consenti incolla": la schermata lo dice e suggerisce l'incolla manuale. Sul web `expo-clipboard` serve anche per copiare il messaggio quando manca la Web Share API.

## Rationale
Un tocco al posto di tieni premuto e Incolla.

## Alternatives
- Solo campo di testo, senza dipendenza.
- `ClipboardPasteButton` di iOS (niente richiesta di permesso): possibile miglioramento futuro.

## Consequences
Serve una nuova build nativa. iOS mostra la richiesta di permesso a ogni lettura degli appunti, finché l'utente non consente sempre nelle Impostazioni.
