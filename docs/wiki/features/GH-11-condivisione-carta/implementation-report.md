---
title: GH-11 — Report di implementazione
type: report
status: draft
sources: [GH-11]
created: 2026-12-24
updated: 2026-12-24
tags: [report, GH-11]
description: Esito della consegna della issue #11: condivisione di una carta come messaggio di testo da incollare nell'app.
---

# GH-11 — Report di implementazione

Feature: [[GH-11-condivisione-carta]] · branch `feat/11-condivisione-carta` · issue [#11](https://github.com/Capo93/my-loyalty-cards/issues/11) · draft PR [#14](https://github.com/Capo93/my-loyalty-cards/pull/14)

## Summary

La condivisione come messaggio da copiare e incollare è implementata e passa tutte le verifiche automatiche. Pannello di condivisione, appunti e decodifica su Hermes **non sono stati provati su un dispositivo**.

## Done

La issue chiedeva che chi riceve "prema sui dati e si trovi la carta". Dopo aver valutato i link (vedi [[GH-11-d1-messaggio-da-incollare]]), l'utente ha scelto "la cosa più semplice": copiare e incollare il messaggio. I criteri sotto sono derivati da quella scelta.

| Criterio (derivato) | Stato | Come è verificato |
| --- | --- | --- |
| "Condividi" nella carta apre il pannello di sistema con un messaggio | ok nei test | `CardOverlayScreen.test.tsx` (messaggio con codice, senza alias; avviso "copiato"; errore); `shareText.test.ts`, `shareText.web.test.ts` |
| Messaggio leggibile con dati che l'app riconosce | ok | `shareCode.test.ts`: prefisso di WhatsApp, nomi accentati, riga spezzata, dati non validi rifiutati |
| "Incolla carta condivisa" nel passo 1, con Incolla, anteprima e Aggiungi | ok nei test | `PasteSharedCardScreen.test.tsx` (flusso dal passo 1, appunti vuoti, incolla negato, testo non valido) |
| Regole dell'import: brand per id o nome, nessun doppione | ok | `PasteSharedCardScreen.test.tsx` (carta già presente, brand per nome, anteprima con il brand di chi riceve) |

**Commit**: `ded90b9` (feature), `5a58128` (correzioni della self-review).

**Verifica**:
- `npx tsc --noEmit` ok
- `npm run lint` ok
- `npm test` ok (172 test)
- `npx prettier --check src app package.json` ok
- `npx expo export -p web` ok

**Self-review** (sottoagente indipendente):
- **Grave, corretto**: su iOS, "Non consentire" alla richiesta di incolla veniva letto come appunti vuoti, e l'errore restava anche dopo un incolla manuale valido.
- **Minor, corretti**: test della validazione zod; test della condivisione nativa e degli errori; avviso "copiato" anche se la copia falliva; anteprima con il brand di chi manda quando la carta c'era già; colore del brand non inviato per i brand del catalogo; riga dei dati illeggibile se spezzata da un a capo.

## Not done / deferred
- Provare a mano su iPhone e Android il giro completo: condivisione su WhatsApp, copia, incolla (con la richiesta "Consenti incolla" di iOS), aggiunta, anche con un brand creato a mano con un nome accentato. `expo-clipboard` ha codice nativo: servono `npm install` sul Mac, `npx expo prebuild --clean -p ios` e una nuova build ([[avvio-locale-ios]]).
- Verificare che il footer della carta aperta (fino a tre bottoni e l'avviso) stia su schermi piccoli come iPhone SE.
- `btoa`/`atob` sono globali di Hermes da React Native 0.74: nei test gira Node, quindi su dispositivo vanno provati.
- Link toccabili (Universal Link): scartati per ora perché richiedono un dominio.

## Blocked
Nessuno.

## MR
Draft PR [#14](https://github.com/Capo93/my-loyalty-cards/pull/14) verso `develop`.

## Related
[[GH-11-condivisione-carta]] · [[GH-10-export-carte]] · [[architettura-app]]
