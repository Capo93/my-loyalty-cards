---
title: Avvio in locale su iOS
type: convention
status: draft
sources: [feat/ios-bundle-id]
created: 2026-12-16
updated: 2026-12-16
tags: [ios, expo, devcontainer, metro, runbook]
description: Come si avvia l'app su simulatore o iPhone da un Mac con una build nativa (expo run:ios), e come convive con il devcontainer.
---

# Avvio in locale su iOS

I comandi passo passo sono nel `README.md`, sezione «Avvio su iOS (solo macOS)». Questa pagina raccoglie il **perché** e i problemi già incontrati. Contesto: [[architettura-app]], [[convenzioni-codice]].

## Build nativa, non Expo Go
L'app include moduli nativi che Expo Go non contiene: `react-native-cloud-storage` (sync iCloud, [[GH-3-sync-cloud]]) e `@react-native-google-signin/google-signin`. Per questo su iOS si usa `npx expo run:ios` (alias `npm run ios`; anche `npm run android` usa `expo run:android`), che genera `ios/` (prebuild, cartella in `.gitignore`), installa i pod e compila. Il bundle id è `com.wavelop.myloyaltycards` (`app.json`). L'entitlement iCloud punta al container `iCloud.com.wavelop.myloyaltycards`: per firmare serve un team Apple Developer a pagamento che li abbia registrati.

La build iOS si fa **sul Mac**: il devcontainer serve solo per il target web (`CLAUDE.md`).

## node_modules separati tra Mac e container
Il Mac e il devcontainer condividono la cartella del progetto (bind mount). Se condividono anche `node_modules`, ogni `npm install` sovrascrive i binari nativi dell'altra piattaforma (es. `lightningcss-darwin-arm64` contro `lightningcss-linux-arm64-gnu`). La soluzione adottata:
- in `.devcontainer/docker-compose.yml`, un volume nominato `node_modules:/workspace/node_modules`, che nel container nasconde la cartella del Mac;
- in `.devcontainer/setup.sh`, `chown` del volume e `npm ci` al primo avvio;
- sul Mac, `npm install` nella cartella del progetto.

Il volume entra in funzione solo dopo **Dev Containers: Rebuild Container**: Compose legge i volumi solo quando crea il container. Per verificarlo: `grep node_modules /proc/mounts` nel container deve restituire una riga.

Stato al 2026-12-16: la modifica a `docker-compose.yml` e `setup.sh` è committata sul branch `feat/ios-bundle-id`. L'avvio su iOS dal Mac è stato confermato dall'utente. Nel container in uso il volume non risultava ancora montato (`/proc/mounts` senza righe `node_modules`): serve un rebuild del container.

## Metro (porta 8081)
Il devcontainer non avvia nessun processo sulla 8081: `postCreateCommand` lancia solo `setup.sh`, e il servizio Compose esegue `sleep infinity`. Metro lo avviano:
- `npx expo run:ios`, a fine build (per evitarlo: `--no-bundler`);
- `npx expo start` lanciato nel container: VS Code inoltra in automatico la 8081 sul `localhost` del Mac, quindi il Metro del Mac non può partire.

La build da Xcode non avvia Metro: il progetto generato non ha una build phase *Start Packager*. In Debug la phase «Bundle React Native code and images» salta il bundling (`SKIP_BUNDLING=1`).

Per lanciare Metro solo a mano: `npx expo run:ios --no-bundler`, poi `npx expo start`.

## Cosa non si verifica sul simulatore
- La scansione con la fotocamera ([[codici-a-barre-e-qr]]) va provata su iPhone.
- La sync iCloud richiede un Apple ID con iCloud Drive attivo. Sul simulatore è poco affidabile: va provata su iPhone.
