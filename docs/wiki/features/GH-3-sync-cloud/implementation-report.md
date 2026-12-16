---
title: GH-3 — Report di implementazione
type: report
status: draft
sources: [GH-3]
created: 2026-12-14
updated: 2026-12-14
tags: [report, GH-3, sync]
description: Esito della consegna della issue #3 (sync con iCloud e Google Drive). Cosa è stato fatto, come è stato verificato, cosa resta aperto e cosa è bloccato.
---

# GH-3 — Report di implementazione

Feature: [[GH-3-sync-cloud]] · branch `feat/3-sync-cloud` · issue [#3](https://github.com/Capo93/my-loyalty-cards/issues/3) · draft PR [#6](https://github.com/Capo93/my-loyalty-cards/pull/6), in pila su #5

## Summary

Sync facoltativa e offline-first delle carte con iCloud e Google Drive. Comprende il modello con `updatedAt` e tombstone, `CloudSyncService`, un controller che gestisce la concorrenza e la schermata Impostazioni. La logica è coperta da test con un cloud in memoria. **Le integrazioni reali con iCloud e Drive non sono verificabili nel container** e vanno provate su dispositivo, dopo aver configurato bundle identifier, container iCloud e client OAuth.

## Done

| Criterio o attività della issue | Come è verificato |
| --- | --- |
| Dopo la reinstallazione l'utente ritrova le carte | merge e ripristino in `CloudSyncService.test.ts` e `syncController.test.ts`; **su dispositivo non verificato** |
| Senza connessione o account l'app resta utilizzabile | errori del cloud senza effetti sui dati locali (`syncController.test.ts`), stato in `syncStatus.test.ts` |
| Nessun dato inviato a server nostri | solo `react-native-cloud-storage` verso iCloud o Drive dell'utente; nessun altro endpoint nel codice |
| `cards.json` con versione dello schema e `updatedAt` per carta | `snapshot.test.ts` |
| `CloudSyncService` con `load`, `save`, `sync` | `CloudSyncService.test.ts` |
| Conflitti: vince l'`updatedAt` più recente per carta | `snapshot.test.ts` |
| Impostazioni: interruttore, ultima sync, "Elimina dati dal cloud" | `SettingsScreen.test.tsx` |

Comandi eseguiti su `a666e1f` (dopo il rebase su #4):
- `npx tsc --noEmit`: ok
- `npm run lint`: ok
- `npm test`: 19 suite, 92 test passati
- `npx prettier --check .`: ok
- `npx expo export --platform web`: ok, senza moduli nativi nel bundle
- `npx expo config`: ok

**Self-review** (subagente indipendente, 1 giro): 1 blocker, 4 major e 4 minor, tutti corretti.
- **Blocker:** le modifiche fatte durante la sync venivano sovrascritte.
- **Major:**
  - il cloud veniva svuotato dopo una reinstallazione;
  - "Elimina dati dal cloud" poteva essere annullata da una sync in coda;
  - l'errore di collegamento dell'account non veniva mostrato;
  - una versione vecchia dell'app riscriveva dati che non sapeva leggere.
- **Minor:**
  - date non valide accettate;
  - scope di Drive non verificato;
  - doppia sync all'attivazione;
  - un'interfaccia duplicata.

## Not done / deferred

- [ ] **Impostazioni nel cloud** (`CloudKVStorage` nella issue): oggi si sincronizzano solo carte e brand dell'utente. L'app non ha ancora impostazioni da salvare.
- [ ] Avvisare nella conferma di "Elimina dati dal cloud" che altri dispositivi con la sync attiva ricreeranno il file.
- [ ] Valutare versioni esatte al posto dei range `^` per le dipendenze native.
- [ ] Sync tra piattaforme diverse (iOS ↔ Android): fuori scope per la issue.
- [ ] Privacy policy e validazione GDPR da parte di un consulente (note della issue).

**Prerequisiti a carico dello sviluppatore:**
- `ios.bundleIdentifier` e container iCloud (capability iCloud);
- progetto Google Cloud con client OAuth Android e Web e schermata di consenso con lo scope `drive.appdata`;
- `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` in `.env`.

**Da provare a mano su dispositivo:**
- reinstallazione con iCloud e con Drive;
- due dispositivi con lo stesso account;
- modalità offline;
- consenso Google con il permesso negato;
- "Elimina dati dal cloud".

## Blocked

- La verifica su dispositivo richiede la configurazione di iCloud e OAuth da parte dello sviluppatore. Il codice in sé non è bloccato.

## MR

Draft PR [#6](https://github.com/Capo93/my-loyalty-cards/pull/6): `feat/3-sync-cloud` → `feat/4-catalogo-brand` ([[GH-3-d2-branch-in-pila-su-gh-4]]). Va ripuntata su `develop` quando #5 entra.
