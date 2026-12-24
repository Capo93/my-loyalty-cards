---
title: D12 — Selettore di file da expo-file-system, input file sul web
type: decision
status: draft
sources: [GH-10]
created: 2026-12-24
updated: 2026-12-24
tags: [decisione, GH-10, import]
description: Il file da importare si sceglie con File.pickFileAsync di expo-file-system, senza nuove dipendenze; sul web con un input file nascosto.
---

# D12 — Selettore di file da expo-file-system, input file sul web

Decisione presa durante [[GH-10-export-carte]] · decisa da: derivata

## Context
Serviva un selettore di file. `expo-document-picker` sarebbe stata una dipendenza in più, mentre `expo-file-system` 58, già aggiunto per l'export ([[GH-10-d1-expo-sharing-e-file-system]]), ha `File.pickFileAsync`. Sul web quella funzione non è supportata.

## Decision
- `src/services/pickFile.ts`: `File.pickFileAsync`. Tipi: su iOS solo `application/json`; su Android anche `text/plain` e `application/octet-stream`, perché molti file manager non riconoscono `.json`. Un file oltre il limite passato dal chiamante (5 MB) non viene letto (`FileTooLargeError`).
- `pickFile.web.ts`: input file nascosto (`.json`), `null` all'evento `cancel`.

## Rationale
Nessuna nuova dipendenza nativa: `expo-file-system` è già nel progetto per l'export, e il suo selettore copre iOS e Android. Sul web basta l'input file del browser.

## Alternatives
- `expo-document-picker`: richiede una dipendenza in più.

## Consequences
In `expo-file-system` 58 anche gli errori del selettore risultano "annullato", senza messaggio. Sul web, nei browser senza evento `cancel` la scelta annullata non si risolve: per questo l'hook non blocca il bottone durante la scelta.
