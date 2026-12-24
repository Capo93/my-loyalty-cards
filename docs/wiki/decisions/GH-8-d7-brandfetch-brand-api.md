---
title: D7 — Brandfetch Brand API per colori e loghi
type: decision
status: done
sources: [GH-8]
created: 2026-12-21
updated: 2026-12-24
tags: [decisione, GH-8, brand, catalogo, brandfetch]
description: Con BRANDFETCH_API_KEY lo script del catalogo prende da Brandfetch il colore di marca e, dopo gli SVG di Commons, il logo.
verified: { by: "human:Capo93", at: 2026-12-24T09:23:30Z }
---

# D7 — Brandfetch Brand API per colori e loghi

Decisione presa durante [[GH-8-testflight-logo-brand]] · decisa da: utente (ha fornito la API key e chiesto di usare Brandfetch per loghi e colori)

## Context
Nessun brand aveva il colore su Wikidata (P465): 246 colori su 322 venivano da una palette di ripiego e 76 dal conteggio dei colori nel testo degli SVG. 180 brand erano senza logo. La chiave era stata messa in `.env` come `BRANDFETCH_CLIENT_ID`, ma è una API key: la Brand API la usa come `Bearer`, mentre il client ID serve solo per il CDN.

## Decision
- Nuova variabile `BRANDFETCH_API_KEY` (in `.env.example`). Lo script chiama `GET https://api.brandfetch.io/v2/brands/<dominio>`, con il dominio preso dal sito su Wikidata (P856).
- **Colore**: è la prima fonte automatica, dopo le correzioni manuali ([[GH-8-d9-correzioni-manuali-catalogo]]) e Wikidata. Ordine dei tipi: `brand`, `accent`, `dark`, `light`. I colori quasi bianchi (tutti i canali sopra 235) sono scartati. Se il brand non è rivendicato (`claimed`), il colore è marcato come da verificare.
- **Logo**: un SVG di Commons resta la fonte migliore; poi Brandfetch; poi un raster di Commons. Su Brandfetch l'ordine è `logo`, `symbol`, `icon`, e SVG prima di PNG e JPEG. I loghi a tema `light` sono esclusi perché sulla targa bianca sparirebbero. Origine registrata come `brandfetch`, da verificare.
- **Cache e quota**: la cache è per dominio e la chiave non entra mai nella chiave di cache. Un 404 viene salvato come vuoto, per non consumare crediti a ogni esecuzione. Con 401, 403 o 429 l'API viene sospesa per il resto dell'esecuzione e l'esecuzione è marcata incompleta.

## Rationale
Brandfetch è l'unica fonte disponibile che dichiara colori di marca tipizzati e loghi già separati per tema. Wikidata non ha colori per questi brand.

## Alternatives
- CDN di Brandfetch con client ID: dà solo il logo, non i colori.
- Logo.dev: il token in `.env` risponde 401.

## Consequences
Al primo lancio i crediti sono finiti dopo circa 100 brand (`no_api_credits`): 95 colori e 55 loghi da Brandfetch; dopo le correzioni di [[GH-8-d9-correzioni-manuali-catalogo]] il catalogo committato ne ha 93 e 53. I brand restanti si coprono rilanciando con una chiave che abbia crediti: quelli già in cache non consumano altri crediti. Alcuni dati sono sbagliati alla fonte (es. lo swoosh di Nike come logo di Cisalfa) e si correggono con [[GH-8-d9-correzioni-manuali-catalogo]].
