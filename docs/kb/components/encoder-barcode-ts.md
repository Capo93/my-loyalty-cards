---
type: Component
title: Encoder EAN-13 e Code 128 in TypeScript puro
description: Encoder senza dipendenze per EAN-13 e Code 128, resi come un unico Path SVG con react-native-svg; funzionano su web, iOS e Android.
tags: [barcode, svg, react-native, project:my-loyalty-cards]
sources:
  - { id: issue, resource: https://github.com/Capo93/my-loyalty-cards/issues/1 }
  - { id: code, resource: https://github.com/Capo93/my-loyalty-cards/tree/feat/1-init-progetto/src/utils }
generated: { by: claude-code/devkit-0.2, at: 2026-12-11T21:30:00Z }
status: draft
---

# Encoder EAN-13 e Code 128 in TypeScript puro

> Non verificato: generato da un agente durante la issue #1. La leggibilità con un lettore reale non è ancora stata provata.

## Perché
Le librerie barcode più diffuse (es. JsBarcode) disegnano sul DOM o su canvas e non funzionano in React Native. Un encoder puro che restituisce moduli `boolean[]`, reso con un solo `<Path>` SVG, funziona ovunque ed è testabile.[^code]

## Schema
- `encodeEan13(value): boolean[]` restituisce 95 moduli. Richiede 13 cifre con cifra di controllo valida (`isValidEan13`).
- `encodeCode128(value): boolean[]` usa il set C per numeri di lunghezza pari (≥ 4 cifre), altrimenti il set B (ASCII stampabile). Checksum = (start + Σ valore·posizione) mod 103.
- QR: `QRCode.create(text, { errorCorrectionLevel: 'M' }).modules` della libreria `qrcode` (JavaScript puro).
- Rendering: una colonna per ogni sequenza di moduli scuri; zona di rispetto di 10 moduli per i barcode e 4 per il QR; `preserveAspectRatio="none"` per riempire la larghezza.

## Trappole
- Nei mockup i numeri EAN di esempio spesso **non** hanno una cifra di controllo valida (es. `8012345674821`): va previsto un fallback su Code 128.
- Test minimi: ogni pattern Code 128 vale 11 moduli e i 106 pattern sono distinti; guardie EAN `101`/`01010`/`101` e parità della prima cifra.

[^issue]: Issue #1, Init progetto
[^code]: src/utils/ean13.ts, code128.ts, qr.ts
