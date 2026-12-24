---
title: GH-8 — Report di implementazione
type: report
status: draft
sources: [GH-8]
created: 2026-12-19
updated: 2026-12-24
tags: [report, GH-8]
description: Esito della consegna della issue #8 (TestFlight): logo, icone, splash, catalogo brand e scorciatoia nuova carta.
---

# GH-8 — Report di implementazione

Feature: [[GH-8-testflight-logo-brand]] · branch `feat/8-testflight-logo-brand` · issue [#8](https://github.com/Capo93/my-loyalty-cards/issues/8) · draft PR [#9](https://github.com/Capo93/my-loyalty-cards/pull/9)

## Summary

Sono pronti logo, icone iOS e Android, splash, catalogo con 142 loghi e scorciatoia. Tutto passa le verifiche automatiche. Icone, splash e scorciatoia **non sono ancora state viste su un dispositivo**.

## Done

La issue è una checklist senza criteri. Quelli sotto sono derivati.

| Criterio (derivato) | Stato | Come è verificato |
| --- | --- | --- |
| Logo univoco applicato a icona iOS, adaptive icon Android (anche monocromatica), splash e favicon | ok | Anteprime controllate a vista. `file` conferma `icon.png` RGB senza alfa. La self-review ha calcolato che il foreground sta nel cerchio sicuro del 66% |
| Loghi dei brand caricati nel catalogo | ok (142/322) | `REPORT.md` e `catalog.test.ts`. Nessun `brandId` cambiato, nessun file rimosso |
| Dalla carta singola si aggiunge un'altra carta dello stesso brand | ok | `CardOverlayScreen.test.tsx`: il bottone apre il passo "2ª carta di questo brand"; con due carte non compare |
| Splash con logo e nome dell'app (richiesta aggiunta) | ok | Anteprima a 390×844 controllata a vista |

Verifica: `npx tsc --noEmit` ok, `npm run lint` ok, `npm test` ok (19 suite, 94 test), `npx prettier --check .` ok.

Self-review (sottoagente indipendente): nessun problema bloccante o grave. Corretti due problemi minori dello script: ImageMagick ora è obbligatorio, e un sorgente SVG che produce un corpo vuoto fa fallire lo script. Gli altri sono elencati sotto, in "Not done / deferred".

## Not done / deferred
- Verifica su dispositivo di icona, splash e layout della scorciatoia. `ios/` è generata e ignorata da git: va rigenerata con `npx expo prebuild --clean -p ios` ([[avvio-locale-ios]]).
- 14 loghi SVG colorano con un blocco `<style>` (es. vodafone, spar, trenitalia). Non è sicuro che iOS lo renda: va controllato. Se non funziona, si possono rendere inline gli stili con svgo in `build-brands.ts`.
- I loghi raster pesano circa 2 MB in tutto (es. `todis.jpg` 3228×939): conviene ridimensionarli a circa 256 px nello script.
- 180 brand ancora senza logo; i colori sono tutti stimati.
- `isSafeSvg` non rifiuta `@import`, `<animate>` e `<set>`. Oggi nessun asset li contiene.
- La voce "fare test" della issue (prova su TestFlight) resta manuale.

## Aggiornamento del 2026-12-21: loghi grandi e colori del catalogo

Richiesta dell'utente: i loghi in Home e al passo 1 erano troppo piccoli, e i colori non erano quelli dei brand. Poi la richiesta di usare Brandfetch per loghi e colori, e di far terminare lo script con un'uscita esplicita.

| Richiesta | Stato | Come è verificato |
| --- | --- | --- |
| Loghi molto più grandi in Home e al passo 1 | fatto, non visto a schermo | `BrandLogoPlate` ([[GH-8-d6-targa-logo-larga]]); test di Home e passo 1 verdi. Nel container non c'è un browser: la resa non è stata vista |
| Colori più fedeli ai brand | fatto, parziale | `REPORT.md`: 93 colori da Brandfetch, 95 dal logo, 65 dall'icona del sito, 2 manuali; restano 67 sulla palette di ripiego ([[GH-8-d7-brandfetch-brand-api]], [[GH-8-d8-colore-dai-pixel-e-dal-sito]]) |
| Brandfetch per loghi e colori | fatto, parziale | Loghi da 142 a 185 (53 da Brandfetch). Provino dei loghi Brandfetch controllato a vista: due scartati ([[GH-8-d9-correzioni-manuali-catalogo]]). Crediti esauriti dopo circa 100 brand |
| Uscita esplicita dello script a fine lavoro | fatto | `main().then(() => process.exit(0), …)` in fondo a `scripts/build-brands.ts`; due lanci completi terminati con exit code 0 |

**File toccati**: `src/features/cards/components/BrandLogoPlate.tsx` (nuovo), `BrandTile.tsx`, `BrandOption.tsx`, `NewBrandOption.tsx`, `src/theme/colors.ts`, `src/theme/spacing.ts`, `scripts/build-brands.ts`, `scripts/brands/lib.ts` (con test), `scripts/brands/overrides.json` (nuovo), `.env.example`, e i file generati del catalogo e di `assets/brands/`.

**Verifica**: `npx tsc --noEmit` ok, `npm run lint` ok, `npm test` ok (19 suite, 98 test), `npx prettier --check scripts src` ok. Nuovi test in `scripts/brands/lib.test.ts` per colore dai pixel, icone del sito e scelta di colore e logo da Brandfetch.

**Non fatto / da fare**
- Vedere la resa della targa sul web (`npx expo start --web`) e su dispositivo.
- Rilanciare con crediti Brandfetch disponibili, per coprire i brand oltre i primi 100 circa.
- Controllare i colori dubbi segnalati: Unieuro (blu scuro), Eni Shop (azzurro chiaro), Enercoop (ha preso il logo di Coop Alleanza 3.0 perché il sito su Wikidata è quello).
- 137 brand restano senza logo.

## Aggiornamento del 2026-12-24: commit, self-review e verifica umana

Le modifiche al codice del 2026-12-21 sono committate in due commit: `913d6b8` (targa del logo in Home e al passo 1) e `9b88cd5` (Brandfetch, colore dai pixel, overrides e catalogo rigenerato). Non sono stati committati `assets/icon.png`, che differisce solo nei metadati (0 pixel diversi), e i loghi scartati da overrides (`buchhandlung-walther-konig.jpg`, `cisalfa-sport.svg`), che nessun file del catalogo usa. I numeri sopra sono allineati alle fonti in `brands.sources.json`.

**Verifica**: `npx tsc --noEmit` ok, `npm run lint` ok, `npm test` ok (19 suite, 98 test).

**Self-review** (sottoagente indipendente, sui due commit): nessun problema bloccante o grave. Tutti i `require` di `brandLogos.generated.ts` puntano a file committati; `execFileSync` riceve array di argomenti senza shell; la chiave Brandfetch arriva solo dall'env. Nove minor, non corretti, sono in "Da fare dalla self-review".

**Verifica umana**: l'utente ha confermato di aver riletto [[GH-8-d6-targa-logo-larga]], [[GH-8-d7-brandfetch-brand-api]], [[GH-8-d8-colore-dai-pixel-e-dal-sito]] e [[GH-8-d9-correzioni-manuali-catalogo]], ora `status: done` con `verified` a suo nome.

**Da fare dalla self-review**
- Un logo Brandfetch scartato in `overrides.json` non scarta il colore della stessa scheda: Cisalfa (`#A54B16`) e Walther König (`#E50C21`) hanno il colore da Brandfetch. Da controllare a vista o escludere tutta la scheda.
- `execFileSync` di ImageMagick e rsvg-convert senza `timeout` né `-limit`: un'immagine ostile presa da un sito può bloccare lo script. `isSafeSvg` non rifiuta `<!DOCTYPE`/`<!ENTITY`.
- Le icone del sito si risolvono rispetto all'URL di partenza, non a quello finale dopo i redirect; `siteIconUrls` non filtra gli schemi diversi da http/https.
- La risposta di Brandfetch non è validata: un 200 con corpo non JSON blocca il run e resta in cache.
- Il run incompleto non pulisce gli asset: restano committati 5 loghi non più usati (`100-montaditos.png`, `energas.jpg`, `enerpetroli.png`, `expert.jpg`, `gifi.png`).
- Il colore dipende da quali strumenti (ImageMagick, rsvg-convert) e versioni sono installati: il commento "deterministico" dello script non è più vero.
- 26 brand sotto il contrasto 4.5:1 sia con il bianco sia con `#111827` (erano 8): il nome a 14 pt in Home ne risente.
- `minHeight: 118` duplicato in `BrandOption.tsx` e `NewBrandOption.tsx`, e badge da 22 pt, non sono token di tema.
- Mancano test per `BrandLogoPlate` e per `sniffFormat`, che sta nello script con l'I/O.
- Da controllare i termini d'uso di Brandfetch sulla conservazione dei loghi nel bundle dell'app.

## Blocked
Nessuno.

## MR
Draft PR [#9](https://github.com/Capo93/my-loyalty-cards/pull/9) verso `develop`.

## Related
[[GH-8-testflight-logo-brand]] · [[GH-4-catalogo-brand]] · [[architettura-app]]
