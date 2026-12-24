---
title: D6 — Logo su una targa larga quanto il riquadro
type: decision
status: done
sources: [GH-8]
created: 2026-12-21
updated: 2026-12-24
tags: [decisione, GH-8, ui, brand]
description: In Home e nella scelta del brand il logo sta su una targa bianca larga quanto il riquadro, non più in un quadratino.
verified: { by: "human:Capo93", at: 2026-12-24T09:23:30Z }
---

# D6 — Logo su una targa larga quanto il riquadro

Decisione presa durante [[GH-8-testflight-logo-brand]] · decisa da: derivata (richiesta utente: "loghi troppo piccoli")

## Context
I loghi stavano in un riquadro quadrato di 34 pt (Home) e 38 pt (passo 1). Quasi tutti i loghi sono scritte orizzontali: in un quadrato restavano larghi pochi pt e risultavano illeggibili.

## Decision
Nuovo componente `src/features/cards/components/BrandLogoPlate.tsx`: targa bianca che occupa tutta la larghezza del riquadro, con altezza fissa da token (`SIZES.homeLogoPlate` 84 pt, `SIZES.pickLogoPlate` 56 pt). Il logo usa `contentFit="contain"` con un margine del 14% dell'altezza.
- Home (`BrandTile`): riquadro alto almeno 140 pt (`SIZES.homeTileHeight`). Sotto la targa ci sono il nome su una riga e il chip con il numero di carte, con testo `COLORS.text` per essere leggibile su ogni colore di brand.
- Passo 1 (`BrandOption`, `NewBrandOption`): riquadro alto almeno 118 pt, nome sotto la targa, spunta di selezione nell'angolo.
- Senza logo: sigla grande (42% dell'altezza). In Home sta su una velatura bianca (`COLORS.plateVeil`), al passo 1 sul colore del brand.

## Rationale
La larghezza è la dimensione che conta per un logo orizzontale: con la targa larga l'area utile cresce di circa quattro volte senza cambiare la griglia (2 colonne in Home, 3 al passo 1).

## Alternatives
- Ingrandire solo il quadrato: con 3 colonne non c'è spazio, e le scritte resterebbero piccole.
- Riquadro tutto bianco con una fascia colorata: il colore del brand perderebbe peso in Home.

## Consequences
`BrandMonogram` resta per le altre schermate (dettaglio brand, anteprima, pannello della carta). La resa non è stata vista in un browser né su un dispositivo.
