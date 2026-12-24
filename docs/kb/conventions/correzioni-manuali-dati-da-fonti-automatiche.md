---
type: Convention
title: Correzioni manuali versionate per i dati generati da fonti automatiche
description: Quando un catalogo è generato da uno script, le correzioni ai dati sbagliati alla fonte stanno in un file di override versionato che vince su ogni fonte, mai nei file generati.
tags: [catalogo, script, dati, brand, project:my-loyalty-cards]
sources:
  - { id: issue, resource: https://github.com/Capo93/my-loyalty-cards/issues/8 }
  - { id: mr, resource: https://github.com/Capo93/my-loyalty-cards/pull/9 }
  - { id: code, resource: https://github.com/Capo93/my-loyalty-cards/blob/9b88cd5cadec11aaa6b8a13b8dfea0aa83c4da35/scripts/brands/overrides.json }
  - { id: wiki, resource: https://github.com/Capo93/my-loyalty-cards/blob/b2f992c14dfb4002d3dc48210af55e4d0952fb92/docs/wiki/decisions/GH-8-d9-correzioni-manuali-catalogo.md }
generated: { by: claude-code/devkit-0.2, at: 2026-12-21T18:10:50Z }
verified: [{ by: "human:Capo93", at: 2026-12-24T09:23:30Z }]
status: stable
---

# Correzioni manuali versionate per i dati generati da fonti automatiche

Rivisto da una persona (decisione GH-8 d9 di my-loyalty-cards).[^wiki]

## Regola
- I file generati da uno script non si modificano a mano: la rigenerazione successiva cancellerebbe la modifica.[^wiki]
- Le correzioni stanno in un file JSON versionato accanto allo script (in my-loyalty-cards `scripts/brands/overrides.json`). Lo script lo legge a ogni esecuzione e la correzione **vince su ogni fonte**, con un'origine distinta (es. `curated`) nel file delle fonti.[^code]
- Ogni voce che scarta un dato porta il **motivo** come valore (`brandId → motivo`), così chi rilegge sa perché è lì.[^code]
- Un valore non valido (es. un HEX malformato) fa fallire lo script invece di essere ignorato.[^wiki]
- Una chiave `_doc` nel file spiega a cosa serve ogni sezione.

## Esempi da my-loyalty-cards
- `colors`: Apple `#000000` (la fonte dava un grigio quasi bianco), Lidl `#0050AA` (la stima dai pixel dava il giallo del logo).[^wiki]
- `rejectedBrandfetchLogos`: un negozio sportivo che prendeva il logo di Nike, una libreria con la foto di un edificio come icona.[^wiki]

## Attenzione (non rivisto da una persona)
> Le note di questa sezione vengono dalla self-review automatica del 2026-12-24 e non sono state riviste da una persona.

Scartare il logo di una scheda sbagliata non scarta gli altri dati della stessa scheda (es. il colore). Se la scheda intera è inaffidabile, il file di override deve poterlo dire in modo esplicito.

## Alternative scartate
Un filtro generico (es. scartare tutte le icone JPEG della fonte) avrebbe tolto 7 loghi buoni per evitarne uno sbagliato.[^wiki]

[^wiki]: https://github.com/Capo93/my-loyalty-cards/blob/b2f992c14dfb4002d3dc48210af55e4d0952fb92/docs/wiki/decisions/GH-8-d9-correzioni-manuali-catalogo.md
[^code]: https://github.com/Capo93/my-loyalty-cards/blob/9b88cd5cadec11aaa6b8a13b8dfea0aa83c4da35/scripts/brands/overrides.json
