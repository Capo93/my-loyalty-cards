---
title: GH-10 — Export e import delle carte in un file JSON
type: feature
status: draft
sources: [GH-10]
created: 2026-12-24
updated: 2026-12-24
tags: [feature, GH-10, export, import, impostazioni, condivisione]
description: In Impostazioni la sezione "Export e import" crea un file JSON con le carte da condividere e reimporta un file aggiungendo solo le carte che mancano per brand e codice.
---

# GH-10 — Export e import delle carte in un file JSON

Issue: [Capo93/my-loyalty-cards#10](https://github.com/Capo93/my-loyalty-cards/issues/10) · branch `feat/10-export-carte` · draft PR [#13](https://github.com/Capo93/my-loyalty-cards/pull/13) · report: `implementation-report.md` in questa cartella

## Motivation

Le carte stanno sul dispositivo e, se la sync è attiva, in una cartella privata dell'app nel cloud dell'utente ([[GH-3-sync-cloud]]), che l'utente non vede. Non c'era modo di tenerne una copia propria, di passarle a un'altra persona o di ricaricarle da un file. L'utente ha poi aggiunto alla issue l'import (senza un import l'export serve a poco) e lo spostamento di "Elimina dati dal cloud" nella sezione Sincronizzazione.

## Comportamento

- **Dove**: in Impostazioni (`/settings`), sezione "Export e import" dopo la sezione Sincronizzazione e la nota sulla privacy. C'è su tutte le piattaforme, anche con la sync spenta e sul web ([[GH-10-d3-sezione-sempre-visibile]]). "Elimina dati dal cloud" ora sta dentro la sezione Sincronizzazione, sotto "Sincronizza ora" ([[GH-10-d10-sezione-unica-e-elimina-nel-sync]]).
- **Bottone "Esporta carte"**: disattivato se non ci sono carte e durante l'export. Il testo sopra dice quante carte finiranno nel file.
- **File**: `le-mie-carte-YYYY-MM-DD-HHmmss.json`, con data e ora locali ([[GH-10-d4-nome-file-con-secondi]]). Il contenuto ha lo stesso formato di `cards.json` del sync (`schemaVersion`, `updatedAt`, `customBrands`, `cards`) senza le carte eliminate. `parseSnapshot` lo rilegge ([[GH-10-d2-formato-del-sync-senza-tombstone]]).
- **iOS e Android**: il file viene scritto nella cache dell'app con `expo-file-system` e passato al pannello di condivisione di `expo-sharing` (`application/json`, UTI `public.json`) ([[GH-10-d1-expo-sharing-e-file-system]]).
- **Web**: Web Share API con il file se il browser la supporta, altrimenti il file si scarica. Chiudere il pannello non è un errore.
- **Errori dell'export**: compaiono sotto il bottone, con ruolo `alert` e live region. C'è un messaggio a parte per quando la condivisione non è disponibile.
- **Import**: "Importa carte" apre il selettore di file (`File.pickFileAsync` di `expo-file-system`, solo `.json` su iOS; sul web un input file, [[GH-10-d12-selettore-expo-file-system]]) e aggiunge le carte del file che mancano:
  - una carta con stesso brand e stesso codice di una già presente, spazi ignorati ([[GH-10-d8-codice-senza-spazi]]), viene saltata: le carte esistenti non vengono mai modificate né eliminate;
  - il brand del file è quello locale con lo stesso id o, se non c'è, con lo stesso nome; i segnaposto si abbinano solo per id ([[GH-10-d7-brand-per-id-poi-per-nome]]);
  - le carte aggiunte mantengono id e date del file, così la sync non le duplica ([[GH-10-d11-id-del-file-conservati]]);
  - niente conferma prima; dopo compare un riepilogo con aggiunte, già presenti, ripetute nel file e non leggibili ([[GH-10-d9-import-senza-conferma]]);
  - vengono rifiutati, con un messaggio, i file danneggiati, di una versione più recente, senza carte o più grandi di 5 MB.
- **Nota informativa**: sotto i bottoni spiega che l'import aggiunge solo le carte mancanti e non modifica né elimina quelle esistenti.

## Codice

- `src/features/export/`: `exportFile.ts` (nome e contenuto), `importCards.ts` (lettura del file e `planImport`, funzioni pure), `hooks/useExportCards.ts`, `hooks/useImportCards.ts`, `components/ExportImportSection.tsx`.
- `src/services/shareFile.ts` e `shareFile.web.ts`: scrittura e condivisione; `src/services/pickFile.ts` e `pickFile.web.ts`: scelta e lettura del file.
- `useCardsStore`: azione `addImported`. `snapshot.ts`: `SnapshotError.reason` (`unreadable` o `newer`).
- `src/features/sync/screens/SettingsScreen.tsx`: inserisce la sezione.

## Decisioni
- [[GH-10-d1-expo-sharing-e-file-system]]
- [[GH-10-d2-formato-del-sync-senza-tombstone]]
- [[GH-10-d3-sezione-sempre-visibile]]
- [[GH-10-d4-nome-file-con-secondi]]
- [[GH-10-d5-nessun-feature-flag]]
- [[GH-10-d6-senza-config-plugin-expo-sharing]]
- [[GH-10-d7-brand-per-id-poi-per-nome]]
- [[GH-10-d8-codice-senza-spazi]]
- [[GH-10-d9-import-senza-conferma]]
- [[GH-10-d10-sezione-unica-e-elimina-nel-sync]]
- [[GH-10-d11-id-del-file-conservati]]
- [[GH-10-d12-selettore-expo-file-system]]

## Related
[[GH-3-sync-cloud]] · [[architettura-app]] · [[GH-11-condivisione-carta]] (riusa `planImport` per la carta incollata)
