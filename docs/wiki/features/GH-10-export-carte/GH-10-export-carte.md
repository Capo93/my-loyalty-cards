---
title: GH-10 — Export delle carte in un file JSON
type: feature
status: draft
sources: [GH-10]
created: 2026-12-24
updated: 2026-12-24
tags: [feature, GH-10, export, impostazioni, condivisione]
description: In Impostazioni la sezione "Export carte" crea un file JSON con le carte e apre il pannello di condivisione del dispositivo, per salvarlo o mandarlo a qualcuno.
---

# GH-10 — Export delle carte in un file JSON

Issue: [Capo93/my-loyalty-cards#10](https://github.com/Capo93/my-loyalty-cards/issues/10) · branch `feat/10-export-carte` · draft PR [#13](https://github.com/Capo93/my-loyalty-cards/pull/13) · report: `implementation-report.md` in questa cartella

## Motivation

Le carte stanno sul dispositivo e, se la sync è attiva, in una cartella privata dell'app nel cloud dell'utente ([[GH-3-sync-cloud]]), che l'utente non vede. Non c'era modo di tenerne una copia propria o di passarle a un'altra persona.

## Comportamento

- **Dove**: in Impostazioni (`/settings`), tra la sezione Sincronizzazione (con la nota sulla privacy) e "Elimina dati dal cloud". La sezione c'è su tutte le piattaforme, anche con la sync spenta e sul web ([[GH-10-d3-sezione-sempre-visibile]]).
- **Bottone "Esporta carte"**: disattivato se non ci sono carte e durante l'export. Il testo sopra dice quante carte finiranno nel file.
- **File**: `le-mie-carte-YYYY-MM-DD-HHmmss.json`, con data e ora locali ([[GH-10-d4-nome-file-con-secondi]]). Il contenuto ha lo stesso formato di `cards.json` del sync (`schemaVersion`, `updatedAt`, `customBrands`, `cards`) senza le carte eliminate. `parseSnapshot` lo rilegge ([[GH-10-d2-formato-del-sync-senza-tombstone]]).
- **iOS e Android**: il file viene scritto nella cache dell'app con `expo-file-system` e passato al pannello di condivisione di `expo-sharing` (`application/json`, UTI `public.json`) ([[GH-10-d1-expo-sharing-e-file-system]]).
- **Web**: Web Share API con il file se il browser la supporta, altrimenti il file si scarica. Chiudere il pannello non è un errore.
- **Errori**: compaiono sotto il bottone, con ruolo `alert` e live region. C'è un messaggio a parte per quando la condivisione non è disponibile.

## Codice

- `src/features/export/`: `exportFile.ts` (nome e contenuto, funzioni pure), `hooks/useExportCards.ts`, `components/ExportCardsSection.tsx`.
- `src/services/shareFile.ts` e `shareFile.web.ts`: scrittura e condivisione, separate per piattaforma.
- `src/features/sync/screens/SettingsScreen.tsx`: inserisce la sezione.

## Decisioni
- [[GH-10-d1-expo-sharing-e-file-system]]
- [[GH-10-d2-formato-del-sync-senza-tombstone]]
- [[GH-10-d3-sezione-sempre-visibile]]
- [[GH-10-d4-nome-file-con-secondi]]
- [[GH-10-d5-nessun-feature-flag]]
- [[GH-10-d6-senza-config-plugin-expo-sharing]]

## Related
[[GH-3-sync-cloud]] · [[architettura-app]]
