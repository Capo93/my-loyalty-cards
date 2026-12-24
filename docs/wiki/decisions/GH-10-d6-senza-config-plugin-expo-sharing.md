---
title: D6 — Senza il config plugin di expo-sharing
type: decision
status: draft
sources: [GH-10]
created: 2026-12-24
updated: 2026-12-24
tags: [decisione, GH-10, export]
description: Il config plugin che npx expo install aggiunge per expo-sharing non entra in app.json: serve solo a ricevere condivisioni.
---

# D6 — Senza il config plugin di expo-sharing

Decisione presa durante [[GH-10-export-carte]] · decisa da: derivata

## Context
`npx expo install expo-sharing` aggiunge `expo-sharing` ai plugin di `app.json`. Il plugin configura la share extension iOS e gli intent filter Android per **ricevere** condivisioni, ed è disattivato di default (`ios.enabled` e `android.enabled` false).

## Decision
Il plugin è stato tolto da `app.json`. Per condividere in uscita non serve: su Android il FileProvider è già dichiarato nel manifest della libreria e copre `Paths.cache`, come ha verificato la self-review.

## Rationale
Si tengono fuori da `app.json` le modifiche che non servono: meno configurazione nativa da rigenerare e controllare.

## Alternatives
- Lasciarlo: non fa nulla, ma modifica `app.json` senza motivo.

## Consequences
Se un giorno l'app dovrà ricevere file da altre app (es. un import da un file condiviso), il plugin andrà aggiunto con `ios.enabled` e/o `android.enabled`.
