---
type: Integration
title: Brandfetch Brand API per colori di marca e loghi da uno script
description: Come usare la Brand API di Brandfetch in uno script di catalogo (API key Bearer, scelta di colori e loghi per tema, cache per dominio, crediti limitati) e cosa aspettarsi dai dati.
tags: [brandfetch, brand, script, catalogo, project:my-loyalty-cards]
sources:
  - { id: issue, resource: https://github.com/Capo93/my-loyalty-cards/issues/8 }
  - { id: mr, resource: https://github.com/Capo93/my-loyalty-cards/pull/9 }
  - { id: code, resource: https://github.com/Capo93/my-loyalty-cards/blob/9b88cd5cadec11aaa6b8a13b8dfea0aa83c4da35/scripts/build-brands.ts }
  - { id: lib, resource: https://github.com/Capo93/my-loyalty-cards/blob/9b88cd5cadec11aaa6b8a13b8dfea0aa83c4da35/scripts/brands/lib.ts }
  - { id: wiki, resource: https://github.com/Capo93/my-loyalty-cards/blob/b2f992c14dfb4002d3dc48210af55e4d0952fb92/docs/wiki/decisions/GH-8-d7-brandfetch-brand-api.md }
generated: { by: claude-code/devkit-0.2, at: 2026-12-21T18:10:50Z }
verified: [{ by: "human:Capo93", at: 2026-12-24T09:23:30Z }]
status: stable
---

# Brandfetch Brand API per colori di marca e loghi da uno script

Rivisto da una persona (decisione GH-8 d7 di my-loyalty-cards).[^wiki]

## Credenziali
- La **Brand API** usa una API key nell'header `Authorization`, schema `Bearer`. È diversa dal **client ID**, che serve solo per il CDN dei loghi (`cdn.brandfetch.io`) e non dà i colori. Conviene tenerle in due variabili distinte, es. `BRANDFETCH_API_KEY` e `BRANDFETCH_CLIENT_ID`, solo in `.env`.[^wiki]
- Chiamata: `GET https://api.brandfetch.io/v2/brands/<dominio>`. Il dominio si può prendere dal sito ufficiale (es. Wikidata P856), senza `www.`.[^code]

## Scegliere colore e logo
- **Colore**: tipi in ordine `brand`, `accent`, `dark`, `light`. Scartare i quasi bianchi (tutti i canali sopra 235): come fondo non distinguono il brand. Se il brand non è `claimed` su Brandfetch, il dato va marcato come da verificare.[^lib]
- **Logo**: tipi in ordine `logo`, `symbol`, `icon`; SVG prima di PNG e JPEG. Su fondo chiaro escludere i loghi a tema `light` (sono chiari, per fondi scuri) e tenere `dark` o senza tema. Accettare solo URL https.[^lib]
- Scartare i brand con `isNsfw`.[^code]

## Cache e crediti
- Cache su disco **per dominio**, mai con la chiave nella chiave di cache. Salvare anche i 404 (come vuoto), altrimenti ogni esecuzione consuma crediti per brand che non esistono.[^wiki]
- Su 401, 403 o 429 sospendere l'API per il resto dell'esecuzione e segnare il run come incompleto: rilanciando, la cache riprende da dove si era fermata.[^code]
- I crediti sono pochi: in my-loyalty-cards sono finiti dopo circa 100 brand (`no_api_credits`).[^wiki]

## Qualità dei dati
- Alcuni dati sono sbagliati alla fonte: lo swoosh di Nike come logo di un negozio di articoli sportivi, la foto di un edificio come icona di una libreria, un grigio quasi bianco come colore di Apple. Servono correzioni manuali versionate: [correzioni manuali](/conventions/correzioni-manuali-dati-da-fonti-automatiche.md).[^wiki]

## Da verificare
- I loghi presi da Brandfetch vanno controllati a vista con un provino prima di pubblicarli.
- Termini d'uso di Brandfetch sulla conservazione dei loghi dentro il bundle di un'app: non controllati.

[^wiki]: https://github.com/Capo93/my-loyalty-cards/blob/b2f992c14dfb4002d3dc48210af55e4d0952fb92/docs/wiki/decisions/GH-8-d7-brandfetch-brand-api.md
[^code]: https://github.com/Capo93/my-loyalty-cards/blob/9b88cd5cadec11aaa6b8a13b8dfea0aa83c4da35/scripts/build-brands.ts
[^lib]: https://github.com/Capo93/my-loyalty-cards/blob/9b88cd5cadec11aaa6b8a13b8dfea0aa83c4da35/scripts/brands/lib.ts
