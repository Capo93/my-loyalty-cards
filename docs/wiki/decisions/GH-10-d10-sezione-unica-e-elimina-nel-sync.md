---
title: D10 — Una sezione Export e import; Elimina dati nella sezione Sincronizzazione
type: decision
status: draft
sources: [GH-10]
created: 2026-12-24
updated: 2026-12-24
tags: [decisione, GH-10, import]
description: Export e import stanno in un'unica sezione con la nota informativa; "Elimina dati dal cloud" passa dentro la sezione Sincronizzazione.
---

# D10 — Una sezione Export e import; Elimina dati nella sezione Sincronizzazione

Decisione presa durante [[GH-10-export-carte]] · decisa da: utente (human:Capo93), dall'anteprima del layout

## Context
"Elimina dati dal cloud" stava fuori dalla sezione Sincronizzazione, dopo la nota sulla privacy. Con l'import serviva un posto anche per il secondo bottone.

## Decision
Ordine della schermata: sezione Sincronizzazione (interruttore, stato, "Sincronizza ora", "Elimina dati dal cloud") → nota sulla privacy → sezione "Export e import" (testo, "Esporta carte", "Importa carte", messaggi, nota informativa).

## Rationale
Le azioni sul cloud stanno insieme, e così quelle sui file.

## Alternatives
- Due sezioni separate per export e import.

## Consequences
La sezione Export e import copia gli stili della sezione Sincronizzazione: estrarre un componente condiviso è un follow-up.
