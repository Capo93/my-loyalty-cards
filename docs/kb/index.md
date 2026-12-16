---
okf_version: "0.2"
---

# Knowledge base del team

Contenuti **non verificati** (status: draft): generati da un agente e da rivedere prima di considerarli affidabili.

## Convenzioni
* [Test di app Expo SDK 58 con Testing Library 14 ed Expo Router](conventions/expo-sdk58-testing.md) - Pattern e trappole per i test Jest di app Expo SDK 58 (fireEvent asincrono, renderRouter, mock di AsyncStorage e safe area, regole ESLint del React Compiler).
* [Differenze di react-native-web da gestire con file di piattaforma](conventions/react-native-web-differenze.md) - API React Native/Expo che sul web non funzionano o funzionano diversamente, e come isolarle con file .web.ts.
* [Scaricare dati e loghi da Wikidata e Wikimedia Commons con uno script](conventions/wikimedia-api-client-automatici.md) - Regole per i client automatici di Wikimedia (User-Agent con contatto, 429 e Retry-After, chiamate a blocchi) e cosa aspettarsi da Wikidata per i brand (P154 sì, P465 quasi mai).

## Componenti
* [Encoder EAN-13 e Code 128 in TypeScript puro](components/encoder-barcode-ts.md) - Encoder senza dipendenze per EAN-13 e Code 128, resi come un unico Path SVG con react-native-svg; funzionano su web, iOS e Android.
* [Sync offline-first di un file JSON nel cloud dell'utente (last-writer-wins per record)](components/sync-offline-first-lww.md) - Schema per sincronizzare dati locali con un file nel cloud personale (iCloud, Drive appDataFolder) con merge per record su updatedAt, tombstone con TTL e gestione della concorrenza.

## Runbook
* [Build iOS in locale di un'app Expo con moduli nativi, accanto a un devcontainer](runbooks/expo-ios-build-locale-con-devcontainer.md) - Come avviare su simulatore o iPhone un'app Expo che Expo Go non può eseguire (expo run:ios dal Mac) e come tenere separati i node_modules del Mac e del devcontainer.

## Progetti
* [my-loyalty-cards, panoramica del progetto](projects/my-loyalty-cards/panoramica.md) - App Expo (iOS come target, web come banco di prova) che raccoglie carte fedeltà e ne mostra il codice alla cassa; stack e scelte principali.
