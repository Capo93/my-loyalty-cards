---
title: D9 — Correzioni manuali del catalogo in overrides.json
type: decision
status: done
sources: [GH-8]
created: 2026-12-21
updated: 2026-12-24
tags: [decisione, GH-8, brand, catalogo]
description: scripts/brands/overrides.json raccoglie i colori scelti a mano e i loghi Brandfetch da scartare; lo script li applica a ogni rigenerazione.
verified: { by: "human:Capo93", at: 2026-12-24T09:23:30Z }
---

# D9 — Correzioni manuali del catalogo in overrides.json

Decisione presa durante [[GH-8-testflight-logo-brand]] · decisa da: derivata

## Context
Le fonti automatiche sbagliano alcuni casi: Apple prendeva `#F5F5F7` da Brandfetch, Lidl il giallo del logo, Cisalfa lo swoosh di Nike e Walther König la foto di un edificio. I file del catalogo sono generati e non si modificano a mano ([[GH-8-d5-catalogo-rigenerato-da-script]]).

## Decision
`scripts/brands/overrides.json` contiene:
- `colors`: `brandId` → HEX. Vince su ogni fonte, con origine `curated`. Oggi contiene apple `#000000` e lidl `#0050AA`.
- `rejectedBrandfetchLogos`: `brandId` → motivo. Quel brand non prende il logo da Brandfetch. Oggi contiene `cisalfa-sport` e `buchhandlung-walther-konig`.

Un HEX non valido fa fallire lo script.

## Rationale
Le correzioni restano versionate e sopravvivono a ogni rigenerazione, senza toccare i file generati.

## Alternatives
- Filtrare tutte le icone JPEG di Brandfetch: avrebbe tolto 7 loghi buoni per evitarne uno sbagliato.

## Consequences
I colori ancora da controllare sono elencati in `src/features/cards/catalog/REPORT.md`. Le correzioni si aggiungono qui e si rilancia `npm run brands:build`.
