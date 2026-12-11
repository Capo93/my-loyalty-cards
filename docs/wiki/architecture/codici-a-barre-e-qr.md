---
title: Codici a barre e QR
type: architecture
status: draft
sources: [GH-1]
created: 2026-12-11
updated: 2026-12-11
tags: [codici, barcode, qr]
description: Come l'app sceglie e disegna la simbologia (EAN-13, Code 128, QR) e come gestisce i codici scansionati.
---

# Codici a barre e QR

Parte di [[architettura-app]], introdotta con [[GH-1-init-progetto]].

## Scelta della simbologia

`buildCode(number, format)` in `src/features/cards/code.ts`:

1. `format = qr`: QR code (correzione d'errore M), matrice generata da `qrcode` (`src/utils/qr.ts`).
2. `format = barcode` e numero EAN-13 valido (13 cifre con cifra di controllo corretta): EAN-13 (`src/utils/ean13.ts`).
3. Altrimenti Code 128 (`src/utils/code128.ts`): set C per numeri di lunghezza pari (≥ 4 cifre), set B per l'ASCII stampabile. Oltre 40 caratteri (`MAX_LINEAR_LENGTH`) un barcode sarebbe troppo fitto per la cassa: viene mostrato come QR. In Modifica il salvataggio come barcode viene bloccato con un suggerimento, e un codice lineare troppo lungo rilevato in scansione si salva come QR (`formatFromScan`).
4. Se nessuna codifica è possibile, `CodeView` mostra "Codice non disponibile".

Il formato salvato è solo `barcode` o `qr`: la simbologia lineare si ricava dal numero a ogni rendering. Il numero di esempio del mockup (`8 012345 674821`) **non** è un EAN-13 valido (la cifra di controllo corretta sarebbe 4), quindi viene reso in Code 128.

## Rendering

`CodeView` disegna un solo `<Path>` SVG: per i barcode una colonna per ogni sequenza di moduli scuri, con zona di rispetto di 10 moduli; per il QR un quadrato per modulo, con zona di rispetto di 4. Inchiostro `#1F1A16` su pannello bianco, come richiede la issue ("codice sempre leggibile").

## Scansione

`ScanScreen` usa `CameraView` di `expo-camera` con i tipi EAN-13/8, UPC-A/E, Code 128/39/93, ITF-14, Codabar, QR, PDF417, Aztec e Data Matrix. I formati 2D (QR, Aztec, Data Matrix, PDF417) si salvano come `qr`, gli altri come `barcode` (`formatFromScan`). **Limite noto:** un codice Aztec, Data Matrix o PDF417 scansionato viene poi mostrato come QR, con lo stesso contenuto ma un simbolo diverso. Va verificato alla cassa (vedi il report di [[GH-1-init-progetto]]).

## Verifica

Gli encoder hanno test unitari (cifra di controllo e parità EAN-13, pattern e checksum Code 128). Nel container non esiste un lettore di codici: la leggibilità reale va verificata a mano con un'app di scansione o un lettore di cassa.
