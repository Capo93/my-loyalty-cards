---
type: Component
title: Logo di un brand su una targa larga quanto il riquadro (React Native)
description: Pattern UI per mostrare loghi orizzontali leggibili in una griglia di riquadri colorati, con targa bianca a larghezza piena, altezza da token e sigla come ripiego.
tags: [react-native, ui, brand, logo, expo-image, project:my-loyalty-cards]
sources:
  - { id: issue, resource: https://github.com/Capo93/my-loyalty-cards/issues/8 }
  - { id: mr, resource: https://github.com/Capo93/my-loyalty-cards/pull/9 }
  - { id: code, resource: https://github.com/Capo93/my-loyalty-cards/blob/913d6b8f84ebeda0e5f780c5411e08e048fc1392/src/features/cards/components/BrandLogoPlate.tsx }
  - { id: wiki, resource: https://github.com/Capo93/my-loyalty-cards/blob/b2f992c14dfb4002d3dc48210af55e4d0952fb92/docs/wiki/decisions/GH-8-d6-targa-logo-larga.md }
generated: { by: claude-code/devkit-0.2, at: 2026-12-21T18:10:50Z }
verified: [{ by: "human:Capo93", at: 2026-12-24T09:23:30Z }]
status: stable
---

# Logo di un brand su una targa larga quanto il riquadro

Rivisto da una persona (decisione GH-8 d6 di my-loyalty-cards).[^wiki]

## Problema
Quasi tutti i loghi dei brand sono scritte orizzontali. In un riquadro quadrato di 34–38 pt restano larghi pochi punti e non si leggono.[^wiki]

## Pattern
- Una **targa bianca** con `alignSelf: 'stretch'` occupa tutta la larghezza del riquadro. L'altezza è fissa e presa dai token di tema (in my-loyalty-cards 84 pt in Home e 56 pt nella griglia di scelta).[^code]
- Il logo usa `expo-image` con `contentFit="contain"` e un margine interno proporzionale all'altezza (14%).[^code]
- Raggio dei bordi pari a `min(radius.md, altezza/4)`. Su sfondo chiaro serve un bordo sottile per staccare la targa.[^code]
- **Senza logo**: sigla grande (42% dell'altezza). Sul colore del brand sta su una velatura bianca semitrasparente, su sfondo chiaro sul colore pieno del brand.[^wiki]
- La targa è **decorativa** (`accessible={false}`, `importantForAccessibility="no-hide-descendants"`): il nome del brand è sempre scritto accanto ed è nell'`accessibilityLabel` dell'elemento premibile.[^code]

## Nota (non rivista da una persona)
> Le note di questa sezione vengono dalla self-review automatica del 2026-12-24 e non sono state riviste da una persona.

- Elementi in sovrimpressione sul riquadro colorato (es. un chip con un conteggio) vanno su fondo chiaro con testo scuro fisso: un testo nel colore "on brand" su un chip bianco sparisce quando quel colore è il bianco.

## Perché funziona
Per un logo orizzontale la dimensione che conta è la larghezza: l'area utile cresce di circa quattro volte senza cambiare la griglia (2 colonne in Home, 3 nella scelta).[^wiki]

## Alternative scartate
- Ingrandire solo il quadrato: con 3 colonne non c'è spazio.
- Riquadro tutto bianco con una fascia colorata: il colore del brand perde peso.[^wiki]

## Limiti
In my-loyalty-cards la resa non è ancora stata vista su dispositivo.

[^wiki]: https://github.com/Capo93/my-loyalty-cards/blob/b2f992c14dfb4002d3dc48210af55e4d0952fb92/docs/wiki/decisions/GH-8-d6-targa-logo-larga.md
[^code]: https://github.com/Capo93/my-loyalty-cards/blob/913d6b8f84ebeda0e5f780c5411e08e048fc1392/src/features/cards/components/BrandLogoPlate.tsx
