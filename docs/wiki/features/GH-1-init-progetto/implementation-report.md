---
title: GH-1 — Report di implementazione
type: report
status: draft
sources: [GH-1]
created: 2026-12-11
updated: 2026-12-11
tags: [report, GH-1]
description: Esito della consegna della issue #1 (init progetto). Cosa è stato fatto, come è stato verificato, cosa resta aperto e cosa è bloccato.
---

# GH-1 — Report di implementazione

Feature: [[GH-1-init-progetto]] · branch `feat/1-init-progetto` · issue [#1](https://github.com/Capo93/my-loyalty-cards/issues/1)

## Summary

Prima versione dell'app con Expo SDK 58 / React Native 0.88 in TypeScript strict: le 8 schermate della issue (consultazione e aggiunta in 2 passi) più la schermata Modifica, con dati persistiti in locale e codici generati in SVG. Tutti i controlli automatici passano. La resa visiva e le funzioni native (fotocamera, luminosità, alert) **non** sono ancora state verificate su un dispositivo. Draft PR [#2](https://github.com/Capo93/my-loyalty-cards/pull/2) verso `develop`.

## Done

| Criterio (derivato dalla issue) | Come è verificato |
| --- | --- |
| Home: contatore, (+), ricerca, griglia a 2 colonne, chip solo se più carte, tocco a 1 o 2 tappe | `HomeScreen.test.tsx` (4 test) |
| Dettaglio brand: indietro, (+) con brand fisso, pila a ventaglio a tonalità vicine | test di navigazione in `HomeScreen.test.tsx`; misure dal mockup, resa visiva non verificata |
| Sovraimpressione: luminosità, codice su pannello bianco, puntini e swipe, Modifica ed Elimina con conferma | `CardOverlayScreen.test.tsx` (5 test, compreso lo swipe → Elimina sulla carta visibile) |
| Passi 1, 1b, 1c → 2b → salvataggio e ritorno alla Home | `ManualEntryScreen.test.tsx` (3 test) |
| Passo 2a, scansione | solo type check e build: **non verificabile sul web senza fotocamera nel container** |
| Modifica, conferma dell'Elimina, stati vuoti, ordine alfabetico ([[GH-1-d3-scope-punti-aperti]]) | test di overlay e Home, `selectors.test.ts` |
| Codici EAN-13, Code 128, QR | `ean13.test.ts`, `code128.test.ts`, `qr.test.ts`, `code.test.ts` |
| Persistenza robusta (validazione per record, backup, nessun blocco sulla splash) | `useCardsStore.test.ts` (8 test) |

Comandi eseguiti sull'ultimo commit di codice (`edfebe1`):
- `npx tsc --noEmit`: ok
- `npm run lint`: ok, 0 warning
- `npm test`: 12 suite, 49 test passati
- `npx prettier --check .`: ok
- `npx expo-doctor`: 20/20
- `npx expo export --platform web`: ok; il dev server web risponde su `localhost:3000`

**Self-review** (subagente indipendente, 2 giri):
- Giro 1: 3 major. Merge dello store tutto-o-niente (rischio di perdere tutte le carte); pagina corrente sbagliata dopo lo swipe sul web; splash bloccata se la lettura fallisce. Più 4 minor. Tutti corretti in `e465a60`.
- Giro 2: 1 major. Falso avviso "dati non leggibili" al primo avvio. Più 4 minor (backup ripetuti, sovrascrittura del blob corrotto, barcode lunghi, `console.warn`). Corretti in `edfebe1`.
- Raggiunto il limite di 2 giri: niente terzo giro.

Altre decisioni: [[GH-1-d2-stack-e-dipendenze]], [[GH-1-d4-kb-locale-non-verificata]], [[GH-1-d5-nessun-feature-flag]], [[GH-1-d6-comandi-di-verifica]].

## Not done / deferred

Rinviati per decisione ([[GH-1-d3-scope-punti-aperti]]):
- [ ] Saldo di gift card e punti delle raccolte.
- [ ] Loghi reali dei brand (oggi sigle; il riquadro "Aggiungi logo" è disattivato).
- [ ] Backup e sincronizzazione iCloud, Apple Wallet.
- [ ] Tema scuro.
- [ ] Luminosità al massimo in automatico all'apertura della carta.

Follow-up emersi:
- [ ] **Da decidere con una persona:** gift card con PIN o valore economico in `expo-secure-store` invece di AsyncStorage (CLAUDE.md riserva secure-store ai dati sensibili).
- [ ] Spostare in `src/theme` gli ultimi valori di spaziatura ancora sparsi (es. `padding: 14` in BrandTile, `gap: 14` nel dettaglio brand, `height: 28` nelle etichette).
- [ ] Ripristinare la luminosità anche quando l'app va in background con la sovraimpressione aperta.
- [ ] Aggiornare `.claude/devkit.json` (oggi `base_branch: main`) se `develop` diventa il branch di integrazione, poi rigenerare AGENTS.md.
- [ ] Rigenerare la sezione generata di AGENTS.md con lo script di setup del devkit (riporta ancora "verifica: nessuno configurato", [[GH-1-d6-comandi-di-verifica]]).
- [ ] Un codice Aztec, Data Matrix o PDF417 scansionato viene mostrato come QR ([[codici-a-barre-e-qr]]): verificare in cassa o salvare la simbologia originale.
- [ ] `supportsTablet: true` con orientamento solo verticale (default dello scaffold, sezione `ios` non toccata): verificare su iPad.

**Da provare a mano su dispositivo iOS/Android:**
- Scansione: permesso concesso, negato e negato definitivamente; torcia; lettura di EAN-13, Code 128 e QR.
- Slider della luminosità e ripristino all'uscita.
- Alert nativo di conferma dell'Elimina.
- Leggibilità alla cassa dei codici generati (EAN-13, Code 128, QR), con un lettore reale.
- Resa grafica rispetto al mockup (font, pila a ventaglio, safe area, tastiera).

## Blocked

none. Il blocco iniziale (`main` assente) è stato risolto su richiesta della persona: `main` e `develop` sono stati creati sul commit di bootstrap `8f2e074` e `develop` è il branch predefinito ([[GH-1-d1-repo-vuoto-solo-branch-feature]]).

## MR

Draft PR [#2](https://github.com/Capo93/my-loyalty-cards/pull/2): `feat/1-init-progetto` → `develop`.

## Related

[[architettura-app]] · [[convenzioni-codice]] · [[codici-a-barre-e-qr]]
