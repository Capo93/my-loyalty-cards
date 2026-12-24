---
title: D1 — expo-sharing ed expo-file-system per condividere il file
type: decision
status: draft
sources: [GH-10]
created: 2026-12-24
updated: 2026-12-24
tags: [decisione, GH-10, export]
description: Per condividere l'export come file si aggiungono expo-sharing ed expo-file-system, installate con npx expo install.
---

# D1 — expo-sharing ed expo-file-system per condividere il file

Decisione presa durante [[GH-10-export-carte]] · decisa da: utente (human:Capo93), alla domanda sulle dipendenze

## Context
La issue chiede di aprire il pannello di condivisione standard per salvare o inviare il JSON. `Share` di React Native condivide solo testo o URL: su Android non si può salvare un file `.json`. `expo-file-system` c'era solo come dipendenza indiretta di `expo`.

## Decision
`npx expo install expo-sharing expo-file-system` (~58.0.25 e ~58.0.18). Il file si scrive in `Paths.cache` con la nuova API `File` e si passa a `Sharing.shareAsync`. Le librerie stanno dietro `src/services/shareFile.ts`; sul web c'è `shareFile.web.ts` (Web Share API o download).

## Rationale
Sono le librerie Expo ufficiali per file e condivisione, compatibili con l'SDK 58, con un FileProvider già pronto su Android. Sono le uniche che permettono di condividere un vero file `.json` su entrambe le piattaforme.

## Alternatives
- `Share` di React Native: niente file su Android.

## Consequences
Servono un prebuild e una nuova build nativa. In `expo-file-system` 58 `File.write()` è asincrona e va attesa: la self-review l'ha trovato, ed è corretto in `b9d9a8a`.
