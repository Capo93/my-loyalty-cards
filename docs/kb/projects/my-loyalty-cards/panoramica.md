---
type: Architecture
title: my-loyalty-cards, panoramica del progetto
description: App Expo (iOS come target, web come banco di prova) che raccoglie carte fedeltà e ne mostra il codice alla cassa; stack e scelte principali.
resource: https://github.com/Capo93/my-loyalty-cards
tags: [project:my-loyalty-cards, expo, architettura]
sources:
  - { id: issue, resource: https://github.com/Capo93/my-loyalty-cards/issues/1 }
  - { id: wiki, resource: https://github.com/Capo93/my-loyalty-cards/blob/feat/1-init-progetto/docs/wiki/architecture/architettura-app.md }
  - { id: issue-3, resource: https://github.com/Capo93/my-loyalty-cards/issues/3 }
  - { id: issue-4, resource: https://github.com/Capo93/my-loyalty-cards/issues/4 }
generated: { by: claude-code/devkit-0.2, at: 2026-12-14T12:00:00Z }
status: draft
---

# my-loyalty-cards, panoramica del progetto

> Non verificato: generato da un agente durante le issue #1, #3 e #4 e non ancora rivisto da una persona.

- **Cosa fa:** carte fedeltà raggruppate per brand; il codice (barcode o QR) si mostra su un pannello bianco con controllo della luminosità; una carta si aggiunge in 2 passi (brand e alias, poi scansione o inserimento manuale).[^issue]
- **Stack:** Expo SDK 58, React Native 0.88, Expo Router, zustand + AsyncStorage (dati solo locali), zod, react-native-svg, expo-camera, expo-brightness.[^wiki]
- **Scelte da ricordare:** nessun backend; il brand nuovo si crea solo al salvataggio; EAN-13 se il numero è valido, altrimenti Code 128; Modifica senza cambio di brand.
- **Catalogo brand (issue #4):** oltre 300 brand italiani generati da `npm run brands:build` (name-suggestion-index, Wikidata, Commons); loghi SVG mostrati con `expo-image`; colore del testo scelto per contrasto WCAG. Vedi [Wikimedia per client automatici](/conventions/wikimedia-api-client-automatici.md).
- **Sync cloud (issue #3):** facoltativa, offline-first, su iCloud o Google Drive dell'utente; sul web non disponibile. Vedi [sync offline-first](/components/sync-offline-first-lww.md).
- **Dettagli:** wiki del progetto, `docs/wiki/architecture/architettura-app.md`.

Riuso trasversale: [encoder barcode](/components/encoder-barcode-ts.md), [test Expo SDK 58](/conventions/expo-sdk58-testing.md), [differenze web](/conventions/react-native-web-differenze.md).

[^issue]: Issue #1, Init progetto
[^wiki]: Wiki del progetto
