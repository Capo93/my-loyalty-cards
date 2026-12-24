---
title: GH-10 — Report di implementazione
type: report
status: draft
sources: [GH-10]
created: 2026-12-24
updated: 2026-12-24
tags: [report, GH-10]
description: Esito della consegna della issue #10: export delle carte in un file JSON condiviso con il pannello di sistema e import che aggiunge solo le carte mancanti.
---

# GH-10 — Report di implementazione

Feature: [[GH-10-export-carte]] · branch `feat/10-export-carte` · issue [#10](https://github.com/Capo93/my-loyalty-cards/issues/10) · draft PR [#13](https://github.com/Capo93/my-loyalty-cards/pull/13)

## Summary

L'export è implementato e tutte le verifiche automatiche passano. Il pannello di condivisione reale **non è stato provato** né su un dispositivo né in un browser.

## Done

La issue è una checklist senza criteri di accettazione: quelli sotto sono derivati.

| Criterio (derivato) | Stato | Come è verificato |
| --- | --- | --- |
| In Impostazioni, tra Sincronizzazione ed "Elimina dati", c'è la sezione "Export carte" | ok | `SettingsScreen.test.tsx` |
| L'export genera un JSON con il timestamp nel nome | ok | `exportFile.test.ts` (nome con data e ora locali; round-trip con `parseSnapshot`, senza `deletedCards`); `SettingsScreen.test.tsx` (nome e contenuto passati al servizio) |
| Si apre il pannello di condivisione standard del dispositivo | ok nei test, non provato a mano | `shareFile.test.ts` (file già scritto quando parte `shareAsync`, sovrascrittura, `ShareUnavailableError`); `shareFile.web.test.ts` (Web Share API, chiusura del pannello, download di ripiego) |
| Errori con un messaggio utile, bottone disattivato senza carte | ok | `SettingsScreen.test.tsx` (errore generico, condivisione non disponibile, bottone disattivato) |

**Commit**: `5ca4026` (feature) e `b9d9a8a` (correzioni della self-review).

**Verifica**:
- `npx tsc --noEmit` ok
- `npm run lint` ok
- `npm test` ok (22 suite, 110 test)
- `npx prettier --check src package.json` ok
- `npx expo export -p web` ok: il bundle usa `shareFile.web.ts`

**Self-review** (sottoagente indipendente):
- **Bloccante, corretto**: in `expo-file-system` 58 `File.write()` restituisce una Promise e non veniva attesa, quindi il pannello poteva ricevere un file vuoto e un errore di scrittura andava perso.
- **Grave, corretto**: i servizi di condivisione non avevano test.
- **Minor, corretti**: annuncio dell'errore con TalkBack (`accessibilityLiveRegion`) e protezione dal doppio tap.
- **Minor, rinviato**: stili della sezione duplicati da `SettingsScreen`.

## Not done / deferred
- Provare a mano il pannello su iPhone e Android. Le nuove librerie hanno codice nativo, quindi serve rigenerare `ios/` con `npx expo prebuild --clean -p ios` e rifare la build ([[avvio-locale-ios]]). Da controllare: "Salva su File" crea il `.json` con il nome giusto e l'invio via mail o messaggio allega il file.
- Provare il web: download su desktop, pannello di condivisione su Safari per iPhone.
- Import di un file esportato: fuori scope.
- Componente `SettingsSection` condiviso per gli stili delle sezioni delle Impostazioni (minor della self-review).
- I test del web usano stub minimi di `document` e `navigator`: jsdom non è compatibile con il setup del preset React Native.
- Il file esportato resta nella cache dell'app finché il sistema non la svuota, e contiene i codici delle carte.

## Aggiornamento del 2026-12-24: import e riordino delle Impostazioni

Richieste aggiunte dall'utente in conversazione, non ancora nel testo della issue.

| Criterio | Stato | Come è verificato |
| --- | --- | --- |
| "Elimina dati dal cloud" sotto la sezione Sincronizzazione | ok | `SettingsScreen.test.tsx`: il bottone sta tra "Sincronizza ora" ed "Esporta carte" |
| Import del file esportato, con nota informativa | ok nei test, non provato a mano | `SettingsScreen.test.tsx` (riepilogo, annullamento, file non valido, file troppo grande, nota); `pickFile.test.ts`, `pickFile.web.test.ts` |
| Stesso brand e stesso codice: la carta si salta, mai sovrascritta | ok | `importCards.test.ts` (spazi ignorati, ripetute nel file); `SettingsScreen.test.tsx` (la carta esistente resta identica) |
| Le carte mancanti per brand e codice si aggiungono | ok | `importCards.test.ts` (brand per id e per nome, segnaposto, collisioni di id, tombstone, nessun doppione dopo `mergeData` con il cloud) |

**Commit**: `70338fc` (import e riordino), `21621b0` (correzioni della self-review). Nello stesso branch, su richiesta dell'utente: `05b1bb1` e `ff43bcb` (numero di build 3, poi 4), `6161cd0` (`ios.appleTeamId`).

**Verifica**:
- `npx tsc --noEmit` ok
- `npm run lint` ok
- `npm test` ok (25 suite, 141 test)
- `npx prettier --check src package.json app.json` ok
- `npx expo export -p web` ok

**Self-review** (secondo giro, sottoagente indipendente):
- **Grave, corretto**: con un id nuovo per ogni carta importata, la sync avrebbe tenuto sia le copie importate sia gli originali del cloud. [[GH-10-d11-id-del-file-conservati]] è stata rivista di conseguenza.
- **Grave, corretto**: i brand segnaposto venivano abbinati per nome, e una carta poteva finire sul segnaposto sbagliato.
- **Minor, corretti**: test dei casi di [[GH-10-d7-brand-per-id-poi-per-nome]]; limite di 5 MB; solo `.json` su iOS; guardia contro il doppio tap ridotta, così il bottone non resta bloccato nei browser senza evento `cancel`; riepilogo che distingue le carte ripetute nel file.
- **Minor, solo documentato**: `expo-file-system` 58 segnala "annullato" anche per gli errori del selettore, quindi in quel caso non compare nessun messaggio.

**Non fatto / da fare**
- Provare l'import a mano su iPhone (scelta da File), Android (Download, Drive) e web. Un secondo import dello stesso file deve saltare tutte le carte.
- Aggiornare il testo della issue #10 con i punti aggiunti in conversazione: lo decide l'utente.
- Componente `SettingsSection` condiviso: ora gli stili sono copiati in `ExportImportSection`.

## Blocked
Nessuno.

## MR
Draft PR [#13](https://github.com/Capo93/my-loyalty-cards/pull/13) verso `develop`.

## Related
[[GH-10-export-carte]] · [[GH-3-sync-cloud]] · [[architettura-app]]
