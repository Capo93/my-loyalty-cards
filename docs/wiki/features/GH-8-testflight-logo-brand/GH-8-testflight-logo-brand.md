---
title: GH-8 — App su TestFlight, logo, icone, splash e scorciatoia nuova carta
type: feature
status: draft
sources: [GH-8]
created: 2026-12-19
updated: 2026-12-21
tags: [feature, GH-8, icona, splash, brand, testflight]
description: Preparazione a TestFlight con logo originale, icone iOS e Android, splash, catalogo completato con 142 loghi e scorciatoia per aggiungere una carta dello stesso brand.
---

# GH-8 — App su TestFlight, logo, icone, splash e scorciatoia nuova carta

Issue: [Capo93/my-loyalty-cards#8](https://github.com/Capo93/my-loyalty-cards/issues/8) · branch `feat/8-testflight-logo-brand` · PR [#9](https://github.com/Capo93/my-loyalty-cards/pull/9) · report: [[implementation-report]] (cartella `features/GH-8-testflight-logo-brand/`)

## Motivation

Per pubblicare su TestFlight l'app usava ancora le icone segnaposto del template Expo, e il catalogo dei brand ([[GH-4-catalogo-brand]]) aveva solo 13 loghi. In più, quando un brand ha una sola carta, la Home apre subito la carta in sovraimpressione e non passa dal dettaglio brand, dove c'è il "+": non c'era un modo rapido per aggiungere una seconda carta dello stesso brand.

## Comportamento

- **Logo**: ventaglio di tre carte, quella davanti con un codice a barre, sul blu accent `#1F5BE6` (`COLORS.accent`), [[GH-8-d1-logo-ventaglio-di-carte]].
- **Icone e splash**: i sorgenti SVG sono in `assets/app-icon/` (`mark.svg`, `mark-mono.svg`, `splash.svg`). `bash scripts/build-app-icons.sh` rigenera:
  - `icon.png`: 1024 px, RGB senza alfa;
  - `android-icon-*.png`: foreground, background e monocromatica;
  - `splash-icon.png`: logo e nome "Le mie carte" in Plus Jakarta Sans ExtraBold;
  - `favicon.png`.

  Lo script richiede `rsvg-convert`, ImageMagick e `npm install` (per il font).
- **Splash**: plugin `expo-splash-screen` in `app.json`, immagine larga 280 pt su blu ([[GH-8-d4-app-json-android-e-splash]]).
- **Catalogo**: rigenerato con `npm run brands:build`, ora i loghi sono 142 su 322 brand ([[GH-8-d5-catalogo-rigenerato-da-script]]).
- **Loghi grandi** (aggiunta del 2026-12-21): in Home e al passo 1 il logo sta su una targa bianca larga quanto il riquadro, non più in un quadratino da 34–38 pt ([[GH-8-d6-targa-logo-larga]]).
- **Colori e loghi del catalogo** (aggiunta del 2026-12-21): colori presi da Brandfetch ([[GH-8-d7-brandfetch-brand-api]]) o misurati sui pixel del logo e dell'icona del sito ([[GH-8-d8-colore-dai-pixel-e-dal-sito]]), con correzioni manuali in `scripts/brands/overrides.json` ([[GH-8-d9-correzioni-manuali-catalogo]]). I loghi passano da 142 a 185 su 322 brand.
- **Scorciatoia**: nella carta in sovraimpressione, se il brand ha una sola carta, il bottone "Aggiungi un'altra carta" apre `/add?brandId=`, cioè il passo 1c con il brand fissato ([[GH-8-d2-scorciatoia-solo-carta-singola]]).

## Decisioni
- [[GH-8-d1-logo-ventaglio-di-carte]]
- [[GH-8-d2-scorciatoia-solo-carta-singola]]
- [[GH-8-d3-nessun-feature-flag]]
- [[GH-8-d4-app-json-android-e-splash]]
- [[GH-8-d5-catalogo-rigenerato-da-script]]
- [[GH-8-d6-targa-logo-larga]]
- [[GH-8-d7-brandfetch-brand-api]]
- [[GH-8-d8-colore-dai-pixel-e-dal-sito]]
- [[GH-8-d9-correzioni-manuali-catalogo]]

## Collegamenti
[[architettura-app]] · [[GH-4-catalogo-brand]] · [[avvio-locale-ios]]
