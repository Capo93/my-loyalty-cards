---
title: GH-1 — Init progetto, app carte fedeltà
type: feature
status: draft
sources: [GH-1]
created: 2026-12-11
updated: 2026-12-11
tags: [feature, GH-1, carte, consultazione, aggiunta]
description: Prima versione dell'app che raccoglie carte fedeltà, gift card e raccolte punti e ne mostra il codice alla cassa (8 schermate della issue #1, più Modifica).
---

# GH-1 — Init progetto, app carte fedeltà

Issue: [Capo93/my-loyalty-cards#1](https://github.com/Capo93/my-loyalty-cards/issues/1) · branch `feat/1-init-progetto` · report: [[implementation-report]]

> Convenzione del ticket: la issue GitHub `#1` non ha una chiave in stile `[A-Z]+-\d+`. In wiki diventa `GH-1`.

## Motivation

Chi ha molte carte fedeltà vuole mostrarle alla cassa senza portarle tutte con sé. L'app le raccoglie in un'unica Home senza tab bar e mostra il codice (barcode o QR) su un pannello bianco sempre leggibile, con controllo della luminosità. L'aggiunta di una carta richiede al massimo 2 passi. Il colore appartiene ai brand; l'interfaccia resta neutra, bianca e blu.

## Comportamento

**Consultazione** (il codice è a un tocco dalla Home per i brand con una carta, a due per gli altri)
- Home: contatore "N carte · M brand", ricerca su brand e alias, griglia a 2 colonne in ordine alfabetico, chip con il numero di carte solo se sono più di una.
- Dettaglio brand: pila a ventaglio di carte da 210 pt (fascia visibile di 72 pt), tonalità vicine del colore del brand, (+) per aggiungere una carta dello stesso brand.
- Sovraimpressione: slider della luminosità, codice su pannello bianco, puntini e scorrimento tra le carte del brand, Modifica ed Elimina con conferma.

**Aggiunta** (passo 1 → passo 2)
- 1 dal (+) della Home: scelta del brand, oppure "Brand non presente" (1b: nome, 8 tinte, anteprima live); alias facoltativo.
- 1c dal (+) del dettaglio brand: brand fisso con lucchetto, si chiede solo l'alias ("Nª carta di questo brand").
- 2a scansione con fotocamera, oppure 2b inserimento manuale con selettore Barcode/QR e anteprima. Dopo il salvataggio si torna alla Home.

**Modifica** (punto aperto, [[GH-1-d3-scope-punti-aperti]]): alias, numero e formato. Il brand non si cambia.

## Decisioni
- [[GH-1-d1-repo-vuoto-solo-branch-feature]]
- [[GH-1-d2-stack-e-dipendenze]]
- [[GH-1-d3-scope-punti-aperti]]
- [[GH-1-d4-kb-locale-non-verificata]]
- [[GH-1-d5-nessun-feature-flag]]
- [[GH-1-d6-comandi-di-verifica]]

## Related
- [[architettura-app]] · [[codici-a-barre-e-qr]] · [[convenzioni-codice]]
