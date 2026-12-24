---
title: GH-3 — Sincronizzazione con iCloud e Google Drive
type: feature
status: draft
sources: [GH-3, GH-10]
created: 2026-12-14
updated: 2026-12-24
tags: [feature, GH-3, sync, icloud, google-drive]
description: Sincronizzazione facoltativa e offline-first delle carte con il cloud personale dell'utente (iCloud su iOS, Google Drive appDataFolder su Android).
---

# GH-3 — Sincronizzazione con iCloud e Google Drive

Issue: [Capo93/my-loyalty-cards#3](https://github.com/Capo93/my-loyalty-cards/issues/3) · branch `feat/3-sync-cloud` · PR [#6](https://github.com/Capo93/my-loyalty-cards/pull/6) · report: [[implementation-report]] (cartella `features/GH-3-sync-cloud/`)

## Motivation

Con i soli dati locali ([[GH-1-init-progetto]]), chi reinstalla l'app o cambia telefono perde tutte le carte. La sync salva le carte nel cloud **dell'utente**: iCloud su iOS, la cartella nascosta `appDataFolder` di Google Drive su Android. Così i dati non passano da server nostri e gli obblighi GDPR si riducono.

## Comportamento

- **Impostazioni** (`/settings`, dal pulsante in Home):
  - interruttore "Sincronizza con iCloud" o "Sincronizza con Google Drive";
  - stato e ora dell'ultima sincronizzazione;
  - "Sincronizza ora";
  - "Elimina dati dal cloud", con conferma, dentro la sezione Sincronizzazione (spostato da [[GH-10-export-carte]]);
  - nota sulla privacy;
  - sezione "Export e import", aggiunta da [[GH-10-export-carte]].
- **Primo avvio:** la sync è spenta. Attivarla su Android avvia il login Google con il solo scope `drive.appdata`. Se l'utente nega il permesso, la schermata lo dice ([[GH-3-d3-ripristino-con-consenso]]).
- **Quando si sincronizza:** all'avvio, al ritorno in primo piano e 2 secondi dopo l'ultima modifica locale. Una sola sync alla volta; quelle richieste nel frattempo vengono accodate.
- **Offline o senza account:** l'app funziona solo in locale e le Impostazioni mostrano l'errore. I dati locali non vengono mai toccati da un errore del cloud.
- **Web:** la sync non è disponibile e la schermata lo spiega ([[GH-3-d1-librerie-e-web-solo-locale]]).

## Merge

`cards.json` contiene `schemaVersion`, i brand dell'utente, le carte con `updatedAt` e i tombstone `deletedCards`.
- **Carte:** per ogni carta vince l'`updatedAt` più recente; se manca, vale `createdAt`.
- **Eliminazioni:** un tombstone vince solo se è più recente della carta. I tombstone si scartano dopo 180 giorni ([[GH-3-d5-tombstone-180-giorni]]).
- **Cloud senza file:** se il file non c'è ancora e il dispositivo è vuoto, non si scrive niente.
- **Versione più nuova:** un file scritto da una versione più nuova dell'app, con record che questa non sa leggere, non viene sovrascritto. I campi sconosciuti dei record vengono conservati.
- **Modifiche durante la sync:** vengono unite al risultato e sincronizzate al giro successivo.

## Decisioni
- [[GH-3-d1-librerie-e-web-solo-locale]]
- [[GH-3-d2-branch-in-pila-su-gh-4]]
- [[GH-3-d3-ripristino-con-consenso]]
- [[GH-3-d4-solo-plugin-cloud-storage]]
- [[GH-3-d5-tombstone-180-giorni]]

Architettura aggiornata: [[architettura-app]]. Dipende da [[GH-4-catalogo-brand]] (branch in pila).
