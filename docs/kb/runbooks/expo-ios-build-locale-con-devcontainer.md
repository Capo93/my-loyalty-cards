---
type: Runbook
title: Build iOS in locale di un'app Expo con moduli nativi, accanto a un devcontainer
description: Come avviare su simulatore o iPhone un'app Expo che Expo Go non può eseguire (expo run:ios dal Mac) e come tenere separati i node_modules del Mac e del devcontainer.
tags: [ios, expo, devcontainer, metro, runbook, project:my-loyalty-cards]
sources:
  - { id: wiki, resource: https://github.com/Capo93/my-loyalty-cards/blob/feat/ios-bundle-id/docs/wiki/conventions/avvio-locale-ios.md }
  - { id: readme, resource: https://github.com/Capo93/my-loyalty-cards/blob/feat/ios-bundle-id/README.md }
  - { id: mr, resource: https://github.com/Capo93/my-loyalty-cards/pull/7 }
generated: { by: claude-code/devkit-0.2, at: 2026-12-16T14:00:00Z }
status: draft
---

# Build iOS in locale di un'app Expo con moduli nativi, accanto a un devcontainer

> Non verificato: generato da un agente sul branch `feat/ios-bundle-id` e non ancora rivisto da una persona. L'avvio su iOS con questi passi è stato provato con successo dallo sviluppatore.

## Quando serve

Se l'app include moduli nativi che Expo Go non contiene (es. `react-native-cloud-storage`, `@react-native-google-signin/google-signin`), Expo Go non basta: serve una build nativa con `npx expo run:ios`, fatta **sul Mac**. Il devcontainer resta per il target web.[^wiki]

## Passi sul Mac

```bash
xcode-select --install && sudo xcode-select -s /Applications/Xcode.app   # una volta
brew install cocoapods watchman                                          # una volta
nvm install && nvm use                                                   # Node da .nvmrc
rm -rf node_modules && npm install          # binari macOS, non quelli del container
npx expo prebuild --platform ios --clean    # genera ios/ (in .gitignore)
npx expo run:ios                            # build, installa, avvia Metro
```

Conviene che gli script `ios`/`android` di `package.json` puntino a `expo run:*` invece di `expo start --ios`, che apre Expo Go.[^readme] Su iPhone reale: Modalità sviluppatore attiva e Team scelto in _Signing & Capabilities_. Capability come iCloud richiedono un account Apple Developer a pagamento con bundle id e container registrati.

## node_modules separati tra Mac e devcontainer

Con la cartella del progetto in bind mount, Mac e container condividono `node_modules` e ogni `npm install` sovrascrive i binari nativi dell'altra piattaforma (es. `lightningcss-darwin-arm64` contro `lightningcss-linux-arm64-gnu`). Soluzione:[^wiki]

- `docker-compose.yml`: volume nominato `node_modules:/workspace/node_modules`, che nel container nasconde la cartella del Mac;
- script di setup del container: `sudo chown node:node /workspace/node_modules && npm ci`;
- sul Mac: `npm install` nella cartella del progetto.

Il volume si attiva solo con **Rebuild Container** (Compose legge i volumi alla creazione). Verifica nel container: `grep node_modules /proc/mounts` deve restituire una riga.

## Metro sulla porta 8081

- `npx expo run:ios` avvia Metro a fine build; `--no-bundler` lo evita, poi `npx expo start` a mano.
- La build da Xcode non avvia Metro (nessuna phase _Start Packager_; in Debug `SKIP_BUNDLING=1`).
- Un `npx expo start` lanciato nel devcontainer occupa la 8081 del Mac (VS Code inoltra la porta): il Metro del Mac non parte. Controllo: `lsof -nP -iTCP:8081 -sTCP:LISTEN`.

## Cosa non si verifica sul simulatore

Scansione con fotocamera e sync iCloud vanno provate su iPhone.

[^wiki]: Wiki di my-loyalty-cards, pagina avvio-locale-ios
[^readme]: README di my-loyalty-cards, sezione «Avvio su iOS (solo macOS)»
