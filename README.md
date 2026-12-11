# Le mie carte

App React Native (Expo) che raccoglie carte fedeltà, gift card e raccolte punti e ne mostra il codice (barcode o QR) alla cassa.

## Requisiti

| Strumento                 | Versione                                               |
| ------------------------- | ------------------------------------------------------ |
| Node.js                   | 24 (quella del devcontainer)                           |
| npm                       | incluso in Node                                        |
| Git                       | qualsiasi versione recente                             |
| Dispositivo (facoltativo) | iPhone/Android con l'app Expo Go, oppure un simulatore |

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
| iOS / Android         | `npx expo start`                   | scansiona il QR con Expo Go o con la fotocamera  |

```text
npm install ──► npx expo start ──┬─► w : browser
                                 ├─► i : simulatore iOS (solo macOS)
                                 └─► QR : Expo Go sul telefono
```

Sul web la fotocamera chiede il permesso del browser. Lo slider della luminosità invece è disattivato, perché il browser non permette di cambiarla.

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
