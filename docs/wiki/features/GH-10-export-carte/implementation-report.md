---
title: GH-10 — Report di implementazione
type: report
status: draft
sources: [GH-10]
created: 2026-12-24
updated: 2026-12-24
tags: [report, GH-10]
description: Esito della consegna della issue #10: export delle carte in un file JSON condiviso con il pannello di sistema.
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

## Blocked
Nessuno.

## MR
Draft PR [#13](https://github.com/Capo93/my-loyalty-cards/pull/13) verso `develop`.

## Related
[[GH-10-export-carte]] · [[GH-3-sync-cloud]] · [[architettura-app]]
