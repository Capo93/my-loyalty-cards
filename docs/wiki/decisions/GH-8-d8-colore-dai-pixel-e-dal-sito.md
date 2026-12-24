---
title: D8 — Colore misurato sui pixel del logo e dall'icona del sito
type: decision
status: done
sources: [GH-8]
created: 2026-12-21
updated: 2026-12-24
tags: [decisione, GH-8, brand, catalogo, colori]
description: Senza colore dichiarato, lo script misura il colore che copre più superficie nel logo o, in mancanza, nell'icona del sito del brand.
verified: { by: "human:Capo93", at: 2026-12-24T09:23:30Z }
---

# D8 — Colore misurato sui pixel del logo e dall'icona del sito

Decisione presa durante [[GH-8-testflight-logo-brand]] · decisa da: derivata

## Context
`dominantSvgColor` sceglieva il colore che compare più volte nel testo dell'SVG, non quello che copre più superficie. Inoltre i loghi PNG e JPEG non venivano analizzati, e i brand senza logo prendevano un colore di ripiego.

## Decision
- **Dai pixel** (`dominantPixelColor` in `scripts/brands/lib.ts`): il logo viene rasterizzato a 64×64 con ImageMagick (per gli SVG prima con `rsvg-convert`, se c'è). Si ignorano trasparenza e bianco, si raggruppano i colori e vince quello che copre più superficie. Se i pixel saturi sono meno del 12% della parte disegnata, il logo è monocromo e vale il suo tono scuro (es. nero per Zara).
- **Dal sito** (`siteIconUrls`): solo per i brand senza colore dichiarato né logo. Lo script legge la home del sito e prova fino a 4 icone dichiarate, dalla più grande (apple-touch-icon, favicon SVG o PNG), più `/apple-touch-icon.png` e `/favicon.ico`. Le icone neutre (grigi, bianco, nero) sono scartate. Le meta `theme-color` non si usano: nei siti provati erano quasi sempre bianche.
- **Senza ImageMagick** si torna al conteggio nel testo SVG e i siti non vengono letti; lo script lo segnala.
- Ordine complessivo delle fonti: correzioni manuali → Wikidata → Brandfetch → logo → icona del sito → palette di ripiego.

## Rationale
La superficie è ciò che l'occhio percepisce come "colore del brand". L'icona del sito è quasi sempre nel colore di marca, anche quando il logo non è disponibile.

## Alternatives
- Aggiungere una dipendenza npm per decodificare le immagini: richiede approvazione. ImageMagick è già un requisito di `scripts/build-app-icons.sh`.

## Consequences
Esito nel catalogo committato: 95 colori dal logo e 65 dall'icona del sito; 67 restano sulla palette di ripiego. Le pagine dei siti che non rispondono non vanno in cache, quindi a ogni lancio vengono riprovate: un lancio dura circa 7 minuti.
