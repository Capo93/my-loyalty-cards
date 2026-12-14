---
title: GH-4 — Report di implementazione
type: report
status: draft
sources: [GH-4]
created: 2026-12-14
updated: 2026-12-14
tags: [report, GH-4]
description: Esito della consegna della issue #4 (catalogo brand). Cosa è stato fatto, come è stato verificato, cosa resta aperto e cosa è bloccato.
---

# GH-4 — Report di implementazione

Feature: [[GH-4-catalogo-brand]] · branch `feat/4-catalogo-brand` · issue [#4](https://github.com/Capo93/my-loyalty-cards/issues/4) · draft PR [#5](https://github.com/Capo93/my-loyalty-cards/pull/5)

## Summary

Lo script del catalogo e l'integrazione nell'app sono completi e verificati. **I dati del catalogo invece sono provvisori**: 322 brand, ma solo 13 con il logo (4%), e tutti i colori sono di ripiego. Wikimedia blocca i download finché lo User-Agent non ha un contatto (`BRANDS_UA_CONTACT`, [[GH-4-d6-user-agent-wikimedia]]). Due criteri di accettazione restano quindi aperti.

## Done

| Criterio della issue | Stato | Come è verificato |
| --- | --- | --- |
| ≥ 200 brand presenti in Italia, `brandId` univoco | ok (322) | `catalog.test.ts` (id univoci, nomi univoci case-insensitive), `REPORT.md` |
| 100% dei brand con un colore HEX valido | ok, ma i colori sono stimati | `catalog.test.ts`. I colori vengono da Wikidata o dal logo, altrimenti da un ripiego: oggi sono tutti di ripiego |
| ≥ 90% con logo vettoriale o PNG 512 px | **non soddisfatto (4%)** | `REPORT.md`, in attesa di `BRANDS_UA_CONTACT` |
| Script rieseguibile e idempotente | ok | 3 esecuzioni consecutive con hash identico degli output, anche con i 429 |
| Fonte tracciata in `brands.sources.json` | ok | `catalog.test.ts` (fonti allineate al catalogo) |

Integrazione nell'app ([[GH-4-d2-catalogo-e-uso-nell-app]]):
- `CATALOG_BRANDS` statico;
- store versione 2 con i soli `customBrands`, con migrazione dalla v1;
- brand segnaposto per le carte orfane;
- logo con `expo-image` in `BrandMonogram`;
- `readableTextColor` in `src/utils/color.ts`.

Il tutto è coperto da `useCardsStore.test.ts`, `color.test.ts` e dai test delle schermate.

Comandi eseguiti su `85c1887`:
- `npx tsc --noEmit`: ok
- `npm run lint`: ok
- `npm test`: 14 suite, 63 test passati
- `npx prettier --check .`: ok
- `npx expo export --platform web`: ok

**Self-review** (subagente indipendente, 1 giro): 1 blocker, 2 major e 3 minor, tutti corretti in `959dbc9` e `85c1887`.
- **Blocker:** gli id instabili facevano scartare delle carte.
- **Major:**
  - "Coop" compariva due volte, una era la Coop ceca;
  - gli SVG di Brandfetch non venivano sanificati.
- **Minor:**
  - un download fallito cancellava il logo pubblicato;
  - la cache non distingueva provider e dominio;
  - mancavano dei test.

Scelta tecnica non nella issue: Wikidata è interrogata con `wbgetentities` e non con SPARQL. Le chiamate a blocchi sono più semplici da mettere in cache e meno soggette a timeout.

## Not done / deferred

- [ ] Rilanciare `npm run brands:build` con `BRANDS_UA_CONTACT` in `.env`, controllare di nuovo i criteri (≥ 90% con logo, colori dai loghi) e committare i dati.
- [ ] I loghi raster non vengono ridimensionati a 512×512 né passati da pngquant: oggi sono 3.
- [ ] Controllo manuale di colori e loghi di bassa qualità (punto 5 delle fonti nella issue). Il report elenca i colori stimati e i 16 brand del seed trovati per nome.
- [ ] 3 brand non raggiungono il contrasto 4.5:1 né con il bianco né con `#111827` (`REPORT.md`).
- [ ] Validazione legale sull'uso dei loghi prima della pubblicazione sugli store (note della issue).
- [ ] Il nome `implementation-report` si ripete in più cartelle feature: in Obsidian `[[implementation-report]]` diventa ambiguo. Valutare nomi univoci per i report.

**Da provare a mano su dispositivo iOS e Android:**
- resa dei loghi SVG e PNG con `expo-image`;
- migrazione dei dati da un'installazione v1.

## Blocked

- I dati completi del catalogo aspettano che la persona imposti `BRANDS_UA_CONTACT` in `.env` ([[GH-4-d7-contatto-in-env]]).

## MR

Draft PR [#5](https://github.com/Capo93/my-loyalty-cards/pull/5): `feat/4-catalogo-brand` → `develop`. La PR di #3 è in pila su questo branch ([[GH-4-d3-ordine-e-branch-in-pila]]).
