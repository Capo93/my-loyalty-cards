# Le mie carte

App React Native (Expo) che raccoglie carte fedeltà, gift card e raccolte punti e ne mostra il codice (barcode o QR) alla cassa.

## Dev container

Il devcontainer serve per il target web. `node_modules` sta in un volume del container, separato da quello del Mac: i due `npm install` non si sovrascrivono i binari nativi. Il volume si attiva con **Dev Containers: Rebuild Container**. Per controllarlo: `grep node_modules /proc/mounts` deve restituire una riga.

Dopo il primo avvio:

```bash
gh auth login     # autenticazione GitHub
devkit-install    # installa il wavelop-devkit
```

## Requisiti

| Strumento             | Versione                                            |
| --------------------- | --------------------------------------------------- |
| Node.js               | 24 (`.nvmrc`, la stessa del devcontainer)           |
| npm                   | incluso in Node                                     |
| Git                   | qualsiasi versione recente                          |
| Per iOS (facoltativo) | macOS con Xcode, CocoaPods e un simulatore o iPhone |

## Installazione

```bash
git clone https://github.com/Capo93/my-loyalty-cards.git
cd my-loyalty-cards
npm install
```

Opzionale: `cp .env.example .env`. Per ora non serve nessuna variabile.

## Avvio

| Dove                  | Comando                            | Poi                                              |
| --------------------- | ---------------------------------- | ------------------------------------------------ |
| Web, in locale        | `npx expo start --web`             | apri http://localhost:8081                       |
| Web, nel devcontainer | `npx expo start --web --port 3000` | apri http://localhost:3000 (porta già inoltrata) |
| iOS, su un Mac        | `npm run ios` (`npx expo run:ios`) | vedi [Avvio su iOS](#avvio-su-ios-solo-macos)    |

Sul web la fotocamera chiede il permesso del browser. Lo slider della luminosità invece è disattivato, perché il browser non permette di cambiarla.

## Avvio su iOS (solo macOS)

L'app usa moduli nativi (sync iCloud, Google Sign-In, fotocamera), quindi **Expo Go non basta**: serve una build nativa. Si fa sul Mac, fuori dal devcontainer.

Prerequisiti, da installare una volta:

```bash
xcode-select --install                     # strumenti da riga di comando (Xcode dall'App Store)
sudo xcode-select -s /Applications/Xcode.app
brew install cocoapods watchman
nvm install                                # Node 24 da .nvmrc
```

Primo avvio, dalla cartella del progetto sul Mac:

```bash
nvm use
rm -rf node_modules && npm install         # dipendenze con binari macOS, non quelle del container
npx expo prebuild --platform ios --clean   # genera ios/ (è in .gitignore)
npx expo run:ios                           # build, installa sul simulatore e avvia Metro (= npm run ios)
```

Per scegliere un dispositivo: `npx expo run:ios --device` (simulatore o iPhone collegato via USB).

Avvii successivi, se non è cambiato codice nativo (dipendenze, `app.json`):

```bash
npx expo run:ios --no-bundler              # solo build e installazione, senza Metro
npx expo start                             # Metro, lanciato a mano quando serve
```

Dopo un cambio di dipendenze native o di `app.json`: `npx expo prebuild --platform ios --clean && npx expo run:ios`.

Note:

- **iPhone reale**: attiva la Modalità sviluppatore sul telefono. Poi apri `ios/Lemiecarte.xcworkspace` e scegli il tuo Team in _Signing & Capabilities_.
- **iCloud**: la capability usa il container `iCloud.com.wavelop.myloyaltycards`. Firmare serve un team Apple Developer a pagamento con il bundle id `com.wavelop.myloyaltycards` registrato.
- **Fotocamera**: la scansione dei codici non funziona sul simulatore, va provata su iPhone.
- **Metro sulla 8081**: lo avvia `npx expo run:ios` (senza `--no-bundler`); la build da Xcode no. Se la 8081 è occupata, trova il processo con `lsof -nP -iTCP:8081 -sTCP:LISTEN`.

## Controlli prima di una consegna

```bash
npx tsc --noEmit        # type check
npm run lint            # ESLint
npm test                # Jest + Testing Library
npx prettier --check .  # formattazione
npx expo-doctor         # coerenza delle dipendenze con l'SDK
```

## Struttura

```text
app/                 rotte Expo Router (solo composizione)
src/features/cards/  schermate, componenti, store, logica delle carte
src/components/      UI condivisa
src/services/        integrazioni di piattaforma (varianti .web.ts)
src/theme/           colori, spaziature, tipografia
src/utils/           funzioni pure (encoder barcode, colori, testo)
docs/wiki/           documentazione del progetto
docs/kb/             knowledge base del team
```

## Approfondimenti

- Architettura: [docs/wiki/architecture/architettura-app.md](docs/wiki/architecture/architettura-app.md)
- Convenzioni: [docs/wiki/conventions/convenzioni-codice.md](docs/wiki/conventions/convenzioni-codice.md)
- Regole per gli agenti: [CLAUDE.md](CLAUDE.md), [AGENTS.md](AGENTS.md)
