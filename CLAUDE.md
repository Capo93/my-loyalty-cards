# CLAUDE.md

Guida per Claude Code su questo progetto React Native (Expo, TypeScript).

## Contesto

- App React Native gestita con **Expo** (Expo Router), linguaggio **TypeScript** in modalità strict.
- In questo devcontainer si sviluppa e si prova **solo il target web** (`react-native-web`).
- Build e test su dispositivi iOS/Android li fa lo sviluppatore a mano, fuori dal container: non lanciare `expo run:ios`, `expo run:android`, `eas build` né modificare le cartelle native `ios/` e `android/`.
- Il codice deve comunque restare cross-platform: il web è un banco di prova, non il target finale.

## Comandi

```bash
npm install                 # dipendenze
npx expo start --web        # dev server web (porta 8081)
npx expo install <pkg>      # aggiungere librerie: sceglie versioni compatibili con l'SDK Expo
npx tsc --noEmit            # type check
npm run lint                # ESLint (expo lint)
npx prettier --check .      # formattazione
npm test                    # test (Jest + React Native Testing Library)
npx expo-doctor             # controllo coerenza dipendenze/SDK
```

Prima di dichiarare finito un task: `npx tsc --noEmit`, `npm run lint` e `npm test` devono passare.

## Struttura

```
app/                  # rotte Expo Router (solo composizione schermate, niente logica)
src/
  features/<feature>/ # codice per funzionalità: components/, hooks/, api/, types.ts
  components/         # componenti UI condivisi e riutilizzabili
  hooks/              # hook condivisi
  services/           # client API, storage, integrazioni
  theme/              # colori, spaziature, tipografia (design token)
  utils/              # funzioni pure
  types/              # tipi condivisi
assets/               # immagini, font
```

- Organizzare per **feature**, non per tipo di file.
- Import con alias `@/` (configurato in `tsconfig.json`), niente percorsi relativi profondi (`../../../`).
- Un componente per file; nome file = nome componente (`CardItem.tsx`).

## Best practice

**TypeScript**
- `strict: true`; niente `any` (usare `unknown` e restringere). Niente `@ts-ignore` senza commento che spieghi perché.
- Tipizzare props, risposte API e stati; validare i dati esterni (es. con `zod`) al confine.

**Componenti**
- Solo function component e hook. Componenti piccoli e presentazionali; logica e fetch in hook dedicati (`useCards()`).
- Stili con `StyleSheet.create` e valori presi da `src/theme`, mai colori o misure hard-coded sparsi.
- Liste lunghe con `FlatList`/`FlashList`, mai `ScrollView` + `map`. `keyExtractor` stabile.
- `React.memo`, `useMemo`, `useCallback` solo dove serve davvero (liste, prop a componenti memoizzati).

**Stato e dati**
- Stato server (fetch, cache, retry): **TanStack Query**.
- Stato client globale: **Zustand** solo se serve; altrimenti stato locale o context mirato.
- Persistenza: `expo-secure-store` per token e dati sensibili, `AsyncStorage` per il resto. Mai segreti nel codice o nel repo.
- Configurazione per ambiente con variabili `EXPO_PUBLIC_*` in `.env` (`.env` non va committato; tenere `.env.example`).

**Cross-platform**
- Usare API e componenti che funzionano su web, iOS e Android. Codice specifico in file `*.web.tsx` / `*.native.tsx` o con `Platform.select`, non con `if` sparsi.
- Librerie native senza supporto web: isolarle dietro un'interfaccia e fornire un'implementazione/stub `.web.ts`.
- Rispettare safe area (`react-native-safe-area-context`) e tastiera (`KeyboardAvoidingView`).

**Accessibilità**
- `accessibilityRole` e `accessibilityLabel` su elementi interattivi e icone; area di tocco minima 44×44.
- Testi scalabili con le impostazioni di sistema; contrasto colori adeguato.

**Test**
- Jest + React Native Testing Library: testare il comportamento visibile (`getByRole`, `getByText`), non i dettagli interni.
- Test unitari per hook, utils e logica di dominio; test di componente per i flussi principali.
- File di test accanto al codice: `CardItem.test.tsx`.

**Qualità e stile**
- ESLint (config Expo) + Prettier; nessun warning lasciato.
- Nomi: componenti `PascalCase`, hook `useCamelCase`, costanti `UPPER_SNAKE_CASE`, file non-componente `camelCase.ts`.
- Niente `console.log` nel codice committato; gestire gli errori con messaggi utili all'utente.

## Regole per Claude

- Chiedere prima di aggiungere una dipendenza; installarla sempre con `npx expo install`.
- Non toccare `ios/`, `android/`, le sezioni `ios`/`android` di `app.json` né i file generati (`.expo/`, `dist/`).
- Modifiche piccole e mirate; non riformattare file non coinvolti.
- Se una funzionalità non si può verificare sul web (fotocamera, notifiche, biometria…), dirlo esplicitamente e indicare cosa testare a mano su dispositivo.
- Messaggi di commit in stile Conventional Commits (`feat:`, `fix:`, `refactor:`…).

@AGENTS.md
