---
title: D1 — Messaggio di testo da copiare e incollare, niente link
type: decision
status: draft
sources: [GH-11]
created: 2026-12-24
updated: 2026-12-24
tags: [decisione, GH-11, condivisione]
description: La carta si condivide come messaggio di testo con una riga di dati; chi lo riceve lo copia e lo incolla nell'app.
---

# D1 — Messaggio di testo da copiare e incollare, niente link

Decisione presa durante [[GH-11-condivisione-carta]] · decisa da: utente (human:Capo93): «la cosa più semplice»

## Context
La issue chiede che chi riceve "prema su quei dati e si trovi la carta". L'app ha lo schema `myloyaltycards://`, ma WhatsApp e Messaggi rendono toccabili solo i link `https`. Gli Universal Link (iOS) e gli App Link (Android) aprono l'app da un link `https`, ma solo se il dominio pubblica `apple-app-site-association` e `assetlinks.json`. L'utente non ha un dominio deciso e non vuole una web app in più.

## Decision
Il messaggio contiene un testo leggibile e una riga `lemiecarte:v1:<base64url del JSON>.`:
- JSON: `b` (id del brand), `bn` (nome), `bc` (colore), `n` (codice), `f` (formato);
- base64url sui byte UTF-8, ottenuti con `encodeURIComponent`, perché Hermes non ha `TextDecoder`;
- il punto finale permette di riconoscere la riga anche se un'app la spezza andando a capo;
- `parseShareMessage` cerca la riga ovunque nel testo e valida con zod;
- la versione nel prefisso permette di cambiare formato in futuro.

## Rationale
Nessuna infrastruttura, nessun permesso, funziona con qualunque app di messaggi.

## Alternatives
- Universal Link / App Link: un tocco solo, ma richiedono un dominio con i file di verifica e l'impronta del certificato Android.
- File della carta da aprire con "Apri con…": due tocchi, share extension e tipo di file da registrare.
- Link `myloyaltycards://`: non toccabile su WhatsApp e Messaggi.

## Consequences
Chi riceve deve copiare e incollare: due passaggi in più rispetto a un link. Se in futuro arriva un dominio, gli Universal Link possono portare gli stessi dati.
