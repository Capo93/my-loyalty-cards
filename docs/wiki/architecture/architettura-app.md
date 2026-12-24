---
title: Architettura dell'app
type: architecture
status: draft
sources: [GH-1, GH-4, GH-3, GH-8, GH-10, GH-11]
created: 2026-12-11
updated: 2026-12-24
tags: [architettura, expo, react-native]
description: Struttura dell'app carte fedeltà (Expo SDK 58, Expo Router, zustand), flussi di navigazione e confini tra rotte, feature e servizi.
---

# Architettura dell'app

App React Native gestita con Expo, nata con [[GH-1-init-progetto]]. Si sviluppa e si prova sul web; il target finale è iOS (vedi [[convenzioni-codice]]).

## Stack

| Area | Scelta | Dove |
| --- | --- | --- |
| Runtime | Expo SDK 58, React Native 0.88, React 19.3, TypeScript 6 strict | `package.json`, `tsconfig.json` |
| Navigazione | Expo Router (stack, modali full screen) | `app/` |
| Stato | zustand + `persist` su AsyncStorage, validato con zod | `src/features/cards/store/useCardsStore.ts` |
| Codici | EAN-13 e Code 128 in TypeScript, QR con `qrcode`, resi con `react-native-svg` | `src/utils/`, `src/features/cards/components/CodeView.tsx` |
| Fotocamera | `expo-camera` (CameraView con scansione, funziona anche sul web) | `src/features/cards/screens/ScanScreen.tsx` |
| Luminosità | `expo-brightness` dietro `src/services/brightness.ts`, stub `.web.ts` | `src/hooks/useScreenBrightness.ts` |
| Catalogo brand | dati generati da `scripts/build-brands.ts`, loghi con `expo-image` ([[GH-4-catalogo-brand]]) | `src/features/cards/catalog/`, `assets/brands/` |
| Sync cloud | `react-native-cloud-storage` (iCloud, Drive `appDataFolder`), `@react-native-google-signin/google-signin` su Android, stub `.web.ts` ([[GH-3-sync-cloud]]) | `src/features/sync/`, `src/services/cloudFile.ts`, `src/services/cloudAccount.ts` |
| Export e import | `expo-file-system` (file nella cache, selettore di file) ed `expo-sharing` (pannello di sistema) dietro `src/services/shareFile.ts` e `pickFile.ts`; sul web Web Share API o download e input file ([[GH-10-export-carte]]) | `src/features/export/`, `src/services/shareFile.ts`, `src/services/pickFile.ts` |
| Condivisione carta | `Share` di React Native dietro `src/services/shareText.ts` (web: Web Share API o appunti); appunti con `expo-clipboard` ([[GH-11-condivisione-carta]]) | `src/features/share/`, `src/services/shareText.ts` |
| Font | Plus Jakarta Sans 400–800 da `@expo-google-fonts` | `app/_layout.tsx`, `src/theme/typography.ts` |
| Test | jest-expo, Testing Library 14, `expo-router/testing-library` | `*.test.ts(x)` accanto al codice |

Le motivazioni sono in [[GH-1-d2-stack-e-dipendenze]]. Non c'è un backend: i dati restano sul dispositivo, quindi TanStack Query non serve.

## Livelli

- `app/`: solo rotte. Ogni file esporta una schermata di `src/features/cards/screens`. `_layout.tsx` carica i font, attende la reidratazione dello store e poi nasconde lo splash. Icone e splash nativi si generano da `assets/app-icon/` con `scripts/build-app-icons.sh` ([[GH-8-testflight-logo-brand]]).
- `src/features/cards/`: dominio (tipi, schemi zod, catalogo brand, selettori, scelta della simbologia), store, hook, componenti e schermate.
- `src/components/`: UI condivisa (Button, IconButton 44×44, TextField, SearchField, Screen con safe area e tastiera, Slider accessibile, EmptyState).
- `src/services/`: integrazioni di piattaforma con varianti `.web.ts` (luminosità, conferma con `window.confirm`, storage, condivisione e scelta di file, condivisione di testo).
- `src/theme/`: design token della issue. Nessun colore o misura sparso nei componenti.
- `src/utils/`: funzioni pure (encoder, colori, testo).

## Rotte

| Rotta | Schermata (issue #1) | Presentazione |
| --- | --- | --- |
| `/` | Home, lista carte | stack |
| `/brand/[brandId]` | Dettaglio brand | stack |
| `/card/[cardId]` | Carta in sovraimpressione | modale full screen, fade |
| `/add` | Passo 1, oppure 1c con `?brandId=` | modale full screen (stack annidato) |
| `/add/new-brand` | Passo 1b | stack annidato |
| `/add/scan` | Passo 2a | stack annidato |
| `/add/manual` | Passo 2b | stack annidato |
| `/add/paste` | Incolla carta condivisa ([[GH-11-condivisione-carta]]) | stack annidato |
| `/settings` | Impostazioni: sincronizzazione ([[GH-3-sync-cloud]]), export e import delle carte ([[GH-10-export-carte]]) | stack |
| `/edit/[cardId]` | Modifica (punto aperto, [[GH-1-d3-scope-punti-aperti]]) | modale |

Regole di navigazione:
- Dalla Home, un brand con una carta apre direttamente `/card/[cardId]`; con più carte apre il dettaglio.
- Nella sovraimpressione di un brand con una sola carta, "Aggiungi un'altra carta" apre `/add?brandId=` ([[GH-8-testflight-logo-brand]]).
- Il brand scelto al passo 1 passa al passo 2 come **parametro di rotta** (`brandId`, oppure `brandName` + `swatch` per un brand nuovo, più `alias`). I parametri sono validati con zod in `draft.ts`, perché possono arrivare anche da un deep link.
- Il brand nuovo viene creato solo al salvataggio della carta (`addCard`): chi abbandona il flusso non lascia brand orfani.
- Dopo il salvataggio, `router.dismissTo('/')` chiude la modale e torna alla Home.
- Nella sovraimpressione la carta corrente si ricava da `onScroll` della FlatList paginata, non da `onMomentumScrollEnd`: react-native-web non emette quell'evento, e iOS non lo emette se si rilascia il dito senza velocità.

## Dati

- `Brand`: `id`, `name`, `monogram` (sigla, usata quando manca il logo), `color`, `onColor` (scelto per contrasto WCAG), `logo` facoltativo (asset di `expo-image`).
- I brand sono di due tipi. Quelli del **catalogo** (`CATALOG_BRANDS`) sono statici e generati da [[GH-4-catalogo-brand]]: non si persistono. Quelli **dell'utente** stanno in `customBrands`. `useAllBrands()` li unisce; `useBrand` cerca prima nel catalogo.
- `LoyaltyCard`: `id`, `brandId`, `alias` (facoltativo), `number`, `format` (`barcode` | `qr`), `createdAt`, `updatedAt` (impostato da `addCard` e `updateCard`, usato dal merge della sync).
- `deletedCards`: id della carta eliminata e data dell'eliminazione (tombstone, [[GH-3-d5-tombstone-180-giorni]]).
- Chiave di persistenza `my-loyalty-cards/cards`, versione 2. La migrazione dalla v1 conserva i brand `custom-*` e quelli usati da una carta. Al primo avvio (nessun dato) non si segnala nulla. In `merge` brand e carte si validano **uno per uno** con zod: si scartano solo i record non validi. Un brand dell'utente con lo stesso id di un brand del catalogo viene scartato. Una carta valida con un brand sconosciuto resta, con un brand segnaposto "Brand non disponibile" (`placeholderBrand`).
- Prima di scartare qualcosa, il dato grezzo viene copiato su `my-loyalty-cards/cards/backup`. È una chiave unica e viene scritta solo se non esiste già, quindi la prima copia non viene sovrascritta. Dopo uno scarto parziale lo stato ripulito viene riscritto, così lo scarto non si ripete a ogni avvio.
- L'esito della lettura (`ok` | `partial` | `failed`, più `backupSaved`) sta in `useStorageStatus`, uno store **non** persistito: aggiornarlo non deve scrivere sullo storage. Con `failed` (JSON corrotto, storage inaccessibile) il layout non resta sulla splash e la Home mostra un avviso; il dato originale non viene toccato finché l'utente non salva.
- Lo store scrive solo ciò che sa rileggere: `addCard` e `updateCard` validano con gli stessi schemi della lettura.
- Ordinamento: Home in ordine alfabetico del brand; nella pila del dettaglio la carta più recente sta davanti.

Dettagli sui codici: [[codici-a-barre-e-qr]].

## Sincronizzazione

Facoltativa e offline-first ([[GH-3-sync-cloud]]):
- **Fonte di verità:** lo store locale. Il cloud contiene una copia (`cards.json`) che si unisce per singola carta.
- **`src/features/sync/`:**
  - `snapshot.ts` legge, scrive e unisce i dati;
  - `CloudSyncService` gestisce `load`, `save`, `sync` e `clear`;
  - `syncController` tiene una sola sync alla volta, accoda le richieste, unisce le modifiche fatte durante la sync e gestisce attivazione ed eliminazione;
  - `useSyncStore` persiste solo `enabled` e `lastSyncAt`;
  - `useCloudSync` (in `app/_layout.tsx`) lancia la sync all'avvio, al ritorno in primo piano e dopo le modifiche.
- **`src/services/cloudFile` e `cloudAccount`:** isolano le librerie native, con varianti `.web.ts` che dichiarano la sync non disponibile.
