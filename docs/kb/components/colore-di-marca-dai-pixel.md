---
type: Component
title: Colore di marca misurato sui pixel del logo o dell'icona del sito
description: Algoritmo per stimare il colore di un brand dalla superficie del logo (ImageMagick, 64×64, bianco e trasparenza ignorati, soglia per i loghi monocromi) con l'icona del sito come ripiego.
tags: [brand, colore, imagemagick, script, catalogo, project:my-loyalty-cards]
sources:
  - { id: issue, resource: https://github.com/Capo93/my-loyalty-cards/issues/8 }
  - { id: mr, resource: https://github.com/Capo93/my-loyalty-cards/pull/9 }
  - { id: code, resource: https://github.com/Capo93/my-loyalty-cards/blob/9b88cd5cadec11aaa6b8a13b8dfea0aa83c4da35/scripts/build-brands.ts }
  - { id: lib, resource: https://github.com/Capo93/my-loyalty-cards/blob/9b88cd5cadec11aaa6b8a13b8dfea0aa83c4da35/scripts/brands/lib.ts }
  - { id: wiki, resource: https://github.com/Capo93/my-loyalty-cards/blob/b2f992c14dfb4002d3dc48210af55e4d0952fb92/docs/wiki/decisions/GH-8-d8-colore-dai-pixel-e-dal-sito.md }
generated: { by: claude-code/devkit-0.2, at: 2026-12-21T18:10:50Z }
verified: [{ by: "human:Capo93", at: 2026-12-24T09:23:30Z }]
status: stable
---

# Colore di marca misurato sui pixel del logo o dell'icona del sito

Rivisto da una persona (decisione GH-8 d8 di my-loyalty-cards).[^wiki]

## Perché
Contare quante volte un colore compare nel testo di un SVG dice poco: vince il colore più ripetuto, non quello che si vede di più. L'occhio percepisce come "colore del brand" quello che **copre più superficie**.[^wiki]

## Algoritmo
1. Rasterizzare il logo a 64×64 RGBA con ImageMagick: `magick -background none <formato>:-[0] -resize 64x64! -depth 8 rgba:-`. Per gli SVG conviene passare prima da `rsvg-convert`, che li rende più fedelmente. Indicare sempre il formato in modo esplicito (`png:-`, `svg:-`…), riconosciuto dai primi byte, così ImageMagick non interpreta formati pericolosi; chiamarlo con `execFile` e un array di argomenti, mai tramite shell.[^code]
2. Ignorare i pixel trasparenti e quelli bianchi (il fondo), raggruppare i colori simili e prendere il gruppo più grande.[^lib]
3. Se i pixel saturi sono meno del 12% della parte disegnata, il logo è monocromo: vale il suo tono scuro (es. nero).[^lib]

## Ripiego: icona del sito
Per i brand senza colore dichiarato né logo: leggere la home del sito e provare fino a 4 icone dichiarate, dalla più grande (apple-touch-icon, favicon SVG o PNG), più `/apple-touch-icon.png` e `/favicon.ico`. Scartare le icone neutre (grigi, bianco, nero). La meta `theme-color` non serve: nei siti provati era quasi sempre bianca.[^wiki]

## Ordine delle fonti usato in my-loyalty-cards
Correzioni manuali → dato dichiarato (Wikidata, Brandfetch) → pixel del logo → icona del sito → palette di ripiego. Esito su 322 brand: 95 colori dal logo, 65 dall'icona del sito, 67 di ripiego.[^wiki]

## Limiti noti (non rivisti da una persona)
> Le note di questa sezione vengono dalla self-review automatica del 2026-12-24 e non sono state riviste da una persona.

- Senza ImageMagick il metodo non funziona. Con versioni diverse di ImageMagick o rsvg-convert il risultato può cambiare, quindi il catalogo non è del tutto deterministico tra macchine diverse.
- Le immagini arrivano da siti di terzi. Conviene impostare un `timeout` sul processo e `-limit memory/width/height`, e rifiutare gli SVG con `<!DOCTYPE` o `<!ENTITY`. In my-loyalty-cards questo è ancora da fare.
- Le icone relative vanno risolte rispetto all'URL **finale** dopo i redirect, non a quello di partenza.

[^wiki]: https://github.com/Capo93/my-loyalty-cards/blob/b2f992c14dfb4002d3dc48210af55e4d0952fb92/docs/wiki/decisions/GH-8-d8-colore-dai-pixel-e-dal-sito.md
[^code]: https://github.com/Capo93/my-loyalty-cards/blob/9b88cd5cadec11aaa6b8a13b8dfea0aa83c4da35/scripts/build-brands.ts
[^lib]: https://github.com/Capo93/my-loyalty-cards/blob/9b88cd5cadec11aaa6b8a13b8dfea0aa83c4da35/scripts/brands/lib.ts
