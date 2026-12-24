---
title: GH-4 — Catalogo brand con logo e colore
type: feature
status: draft
sources: [GH-4]
created: 2026-12-14
updated: 2026-12-21
tags: [feature, GH-4, brand, catalogo, loghi]
description: Catalogo dei brand italiani con colore e logo, generato da uno script ripetibile e usato nell'app al passo 1 e nelle carte.
---

# GH-4 — Catalogo brand con logo e colore

Issue: [Capo93/my-loyalty-cards#4](https://github.com/Capo93/my-loyalty-cards/issues/4) · branch `feat/4-catalogo-brand` · PR [#5](https://github.com/Capo93/my-loyalty-cards/pull/5) · report: [[implementation-report]] (cartella `features/GH-4-catalogo-brand/`)

## Motivation

Con i soli 8 brand di esempio della v1 ([[GH-1-init-progetto]]) l'utente doveva creare quasi ogni brand a mano, scegliendo una tinta generica. Un catalogo dei brand italiani che emettono carte fedeltà, gift card e raccolte punti fa trovare subito il brand al passo 1 e rende la carta riconoscibile, con il logo e il colore del brand.

## Comportamento

- **Passo 1:** la ricerca copre il catalogo (oltre 300 brand) più i brand creati dall'utente. "Brand non presente" resta per i brand mancanti.
- **Tessera del brand:** se il brand ha un logo, viene mostrato su un riquadro bianco al posto della sigla. Altrimenti resta la sigla sul colore del brand. In Home e al passo 1 il riquadro è una targa larga quanto la tessera ([[GH-8-d6-targa-logo-larga]]).
- **Testo sopra il colore:** bianco o `#111827`, scelto per contrasto WCAG (`readableTextColor`).
- **Brand sparito:** se un brand non esiste più, né nel catalogo né tra quelli dell'utente, la carta resta visibile con il brand "Brand non disponibile".

> Aggiornamento GH-8 (2026-12-19): il catalogo è stato rigenerato con 142 loghi su 322 brand ([[GH-8-testflight-logo-brand]]).
>
> Aggiornamento GH-8 (2026-12-21): 185 loghi; colori da Brandfetch, dai pixel del logo o dall'icona del sito, con correzioni manuali ([[GH-8-d7-brandfetch-brand-api]], [[GH-8-d8-colore-dai-pixel-e-dal-sito]], [[GH-8-d9-correzioni-manuali-catalogo]]).

## Script del catalogo

`npm run brands:build` (Node ≥ 22.18, esegue direttamente `scripts/build-brands.ts`):
1. **Fonti dei brand:** name-suggestion-index, categorie retail e servizi filtrate su `it`, più la lista seed della issue. Il seed preferisce le voci italiane e salta gli omonimi esteri.
2. **Wikidata:** chiamate `wbgetentities` a blocchi da 50 per logo (P154), colore (P465) e sito (P856). Poi Commons per i file del logo.
3. **Brandfetch Brand API** (`BRANDFETCH_API_KEY`, facoltativa): colore di marca e logo, dopo gli SVG di Commons e prima dei loghi raster ([[GH-8-d7-brandfetch-brand-api]]). Fallback facoltativi per i loghi: Logo.dev e CDN di Brandfetch, solo con le chiavi in `.env` ([[GH-4-d1-fonti-senza-chiavi]]).
4. **Loghi:** gli SVG vengono controllati (niente script, eventi, `foreignObject`, riferimenti esterni), ottimizzati con svgo e controllati di nuovo. Ordine delle fonti del colore: `scripts/brands/overrides.json` → Wikidata → Brandfetch → pixel del logo → icona del sito → palette di ripiego ([[GH-8-d8-colore-dai-pixel-e-dal-sito]], [[GH-8-d9-correzioni-manuali-catalogo]]). Le stime sono marcate da verificare. La misura sui pixel richiede ImageMagick (e, per gli SVG, preferibilmente `rsvg-convert`).
5. **Id stabili:** gli id già pubblicati vengono sempre riusati (per QID o per nome). Un brand che esce dalle fonti resta nel catalogo con `origin: retained`. Se un nome si ripete, l'id prende un suffisso.
6. **Output:** deterministici, scritti solo se cambiano: `src/features/cards/catalog/brands.json`, `brands.sources.json`, `brandLogos.generated.ts`, `REPORT.md` e `assets/brands/<brandId>.<ext>`.

Lo script termina con un'uscita esplicita (`process.exit`) a fine lavoro. Il download da Commons richiede un contatto nello User-Agent ([[GH-4-d6-user-agent-wikimedia]], [[GH-4-d7-contatto-in-env]]). I file scaricati restano in cache in `scripts/.cache/`, ignorata da git.

## Decisioni
- [[GH-4-d1-fonti-senza-chiavi]]
- [[GH-4-d2-catalogo-e-uso-nell-app]]
- [[GH-4-d3-ordine-e-branch-in-pila]]
- [[GH-4-d4-nessun-feature-flag]]
- [[GH-4-d5-expo-image-e-svgo]]
- [[GH-4-d6-user-agent-wikimedia]]
- [[GH-4-d7-contatto-in-env]]

Architettura aggiornata: [[architettura-app]].
