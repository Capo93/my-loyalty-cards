---
type: Component
title: Sync offline-first di un file JSON nel cloud dell'utente (last-writer-wins per record)
description: Schema per sincronizzare dati locali con un file nel cloud personale (iCloud, Drive appDataFolder) con merge per record su updatedAt, tombstone con TTL e gestione della concorrenza.
tags: [sync, offline-first, icloud, google-drive, react-native, project:my-loyalty-cards]
sources:
  - { id: issue, resource: https://github.com/Capo93/my-loyalty-cards/issues/3 }
  - { id: code, resource: https://github.com/Capo93/my-loyalty-cards/tree/feat/3-sync-cloud/src/features/sync }
  - { id: mr, resource: https://github.com/Capo93/my-loyalty-cards/pull/6 }
generated: { by: claude-code/devkit-0.2, at: 2026-12-14T12:00:00Z }
status: draft
---

# Sync offline-first di un file JSON nel cloud dell'utente

> Non verificato: generato da un agente durante la issue #3. Testato con un cloud in memoria, **non ancora su dispositivo**.

## Schema
- **Fonte di verità.** Lo store locale è la fonte di verità. Nel cloud c'è un unico file (es. `cards.json`) con `schemaVersion`, i record e i tombstone.[^code]
- **Merge per record:**
  - vince l'`updatedAt` più recente; se manca, vale `createdAt`;
  - un tombstone (`id → data di eliminazione`) vince solo se più recente del record;
  - i tombstone scadono dopo un TTL (180 giorni), così il file non cresce per sempre.
- **Confronto canonico.** Il confronto tra lo stato locale e quello remoto usa JSON con chiavi ordinate. Senza, un ordine diverso delle chiavi causa scritture inutili.
- **Compatibilità in avanti:**
  - gli schemi zod sono `looseObject`, così i campi sconosciuti si conservano;
  - se il file contiene record che questa versione non sa leggere, non lo si riscrive.

## Trappole evitate
- **Reinstallazione.** Il file nel cloud può non essere ancora visibile (iCloud lo scarica in ritardo). Se il remoto è assente e il locale è vuoto, **non scrivere**: si cancellerebbe la copia vera.
- **Modifiche durante la sync.** Prima di applicare il risultato, unirlo con lo stato locale *attuale*, non con quello letto all'inizio, e accodare un altro giro.
- **Una sola sync alla volta.** Un `inFlight` con un flag `again` per le richieste arrivate nel frattempo.
- **"Elimina dati dal cloud".** Spegnere prima la sync, attendere quella in corso, poi cancellare il file. Altrimenti una sync in coda lo ricrea. Gli altri dispositivi con la sync attiva lo ricreeranno comunque: va detto all'utente.
- **Modifiche applicate dalla sync.** Il watcher delle modifiche locali deve ignorarle (flag `applying`), altrimenti la sync rilancia se stessa.

## Piattaforme
- **Librerie:** `react-native-cloud-storage` (iCloud su iOS, Drive REST con un access token) e `@react-native-google-signin/google-signin` con il solo scope `drive.appdata`. Prima di usare il token, verificare che lo scope sia stato concesso (`addScopes`).
- **Plugin:** il config plugin di google-signin, senza Firebase e senza opzioni, rompe il prebuild. Su Android non serve.
- **Web:** gli stub `.web.ts` dichiarano la sync non disponibile e tengono i moduli nativi fuori dal bundle.

[^code]: `src/features/sync/` e `src/services/cloudFile.ts`, `cloudAccount.ts`, branch feat/3-sync-cloud
