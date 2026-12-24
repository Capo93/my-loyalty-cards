---
okf_version: "0.2"
---

# Knowledge base del team

Ogni concetto dichiara il suo livello di fiducia: **non verificato** (`status: draft`, generato da un agente e da rivedere) oppure **rivisto da una persona** (`status: stable` con `verified` umano). I concetti rivisti sono segnati con ✓.

## Convenzioni
* [Test di app Expo SDK 58 con Testing Library 14 ed Expo Router](conventions/expo-sdk58-testing.md) - Pattern e trappole per i test Jest di app Expo SDK 58 (fireEvent asincrono, renderRouter, mock di AsyncStorage e safe area, regole ESLint del React Compiler).
* [Differenze di react-native-web da gestire con file di piattaforma](conventions/react-native-web-differenze.md) - API React Native/Expo che sul web non funzionano o funzionano diversamente, e come isolarle con file .web.ts.
* [Scaricare dati e loghi da Wikidata e Wikimedia Commons con uno script](conventions/wikimedia-api-client-automatici.md) - Regole per i client automatici di Wikimedia (User-Agent con contatto, 429 e Retry-After, chiamate a blocchi) e cosa aspettarsi da Wikidata per i brand (P154 sì, P465 quasi mai).
* ✓ [Correzioni manuali versionate per i dati generati da fonti automatiche](conventions/correzioni-manuali-dati-da-fonti-automatiche.md) - Quando un catalogo è generato da uno script, le correzioni ai dati sbagliati alla fonte stanno in un file di override versionato che vince su ogni fonte, mai nei file generati.

## Componenti
* [Encoder EAN-13 e Code 128 in TypeScript puro](components/encoder-barcode-ts.md) - Encoder senza dipendenze per EAN-13 e Code 128, resi come un unico Path SVG con react-native-svg; funzionano su web, iOS e Android.
* [Sync offline-first di un file JSON nel cloud dell'utente (last-writer-wins per record)](components/sync-offline-first-lww.md) - Schema per sincronizzare dati locali con un file nel cloud personale (iCloud, Drive appDataFolder) con merge per record su updatedAt, tombstone con TTL e gestione della concorrenza.
* ✓ [Colore di marca misurato sui pixel del logo o dell'icona del sito](components/colore-di-marca-dai-pixel.md) - Algoritmo per stimare il colore di un brand dalla superficie del logo (ImageMagick, 64×64, bianco e trasparenza ignorati, soglia per i loghi monocromi) con l'icona del sito come ripiego.
* ✓ [Logo di un brand su una targa larga quanto il riquadro (React Native)](components/targa-logo-brand-react-native.md) - Pattern UI per mostrare loghi orizzontali leggibili in una griglia di riquadri colorati, con targa bianca a larghezza piena, altezza da token e sigla come ripiego.

## Integrazioni
* ✓ [Brandfetch Brand API per colori di marca e loghi da uno script](integrations/brandfetch-brand-api.md) - Come usare la Brand API di Brandfetch in uno script di catalogo (API key Bearer, scelta di colori e loghi per tema, cache per dominio, crediti limitati) e cosa aspettarsi dai dati.

## Runbook
* [Build iOS in locale di un'app Expo con moduli nativi, accanto a un devcontainer](runbooks/expo-ios-build-locale-con-devcontainer.md) - Come avviare su simulatore o iPhone un'app Expo che Expo Go non può eseguire (expo run:ios dal Mac) e come tenere separati i node_modules del Mac e del devcontainer.

## Progetti
* [my-loyalty-cards, panoramica del progetto](projects/my-loyalty-cards/panoramica.md) - App Expo (iOS come target, web come banco di prova) che raccoglie carte fedeltà e ne mostra il codice alla cassa; stack e scelte principali.
