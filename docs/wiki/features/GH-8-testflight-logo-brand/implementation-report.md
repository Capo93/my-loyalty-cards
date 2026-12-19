---
title: GH-8 — Report di implementazione
type: report
status: draft
sources: [GH-8]
created: 2026-12-19
updated: 2026-12-19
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

## Blocked
Nessuno.

## MR
Draft PR [#9](https://github.com/Capo93/my-loyalty-cards/pull/9) verso `develop`.

## Related
[[GH-8-testflight-logo-brand]] · [[GH-4-catalogo-brand]] · [[architettura-app]]
