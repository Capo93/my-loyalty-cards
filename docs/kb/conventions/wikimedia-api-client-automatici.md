---
type: Convention
title: Scaricare dati e loghi da Wikidata e Wikimedia Commons con uno script
description: Regole per i client automatici di Wikimedia (User-Agent con contatto, 429 e Retry-After, chiamate a blocchi) e cosa aspettarsi da Wikidata per i brand (P154 sì, P465 quasi mai).
tags: [wikidata, wikimedia, script, brand, project:my-loyalty-cards]
sources:
  - { id: issue, resource: https://github.com/Capo93/my-loyalty-cards/issues/4 }
  - { id: code, resource: https://github.com/Capo93/my-loyalty-cards/blob/feat/4-catalogo-brand/scripts/build-brands.ts }
  - { id: wiki, resource: https://github.com/Capo93/my-loyalty-cards/blob/feat/4-catalogo-brand/docs/wiki/decisions/GH-4-d6-user-agent-wikimedia.md }
generated: { by: claude-code/devkit-0.2, at: 2026-12-14T12:00:00Z }
status: draft
---

# Scaricare dati e loghi da Wikidata e Wikimedia Commons con uno script

> Non verificato: generato da un agente durante la issue #4 e non ancora rivisto da una persona.

## Regole
- **User-Agent con un contatto.** La policy Wikimedia chiede ai client automatici uno User-Agent con nome del tool e un contatto (url o email). Senza contatto `upload.wikimedia.org` risponde **429 con `Retry-After: 600`**. Il contatto va in una variabile d'ambiente (es. `BRANDS_UA_CONTACT` in `.env`), mai nel codice.[^code]
- **Mai uno User-Agent da browser** per aggirare il blocco: viola la policy e rischia un blocco permanente.[^wiki]
- **429 e Retry-After.** Su attese brevi conviene ritentare rispettando `Retry-After`. Su attese lunghe è meglio chiudere il giro, conservare quanto già scaricato e lasciare che una cache su disco riprenda al giro successivo.
- **Pausa di cortesia** di circa 1 s tra le richieste all'API di Wikidata.
- **`wbgetentities` a blocchi da 50 id** al posto di SPARQL per leggere molte entità note per QID: le risposte si mettono in cache per blocco e non vanno in timeout.

## Cosa aspettarsi per i brand
- **P154 (logo):** spesso presente, di solito un file SVG su Commons. Si scarica tramite `imageinfo` dell'API di Commons.
- **P465 (colore sRGB):** quasi sempre assente per i brand commerciali. Il colore va ricavato dal logo (colore dominante non bianco né nero) e marcato come stimato.
- **P856 (sito):** utile come dominio per i fallback (Brandfetch, Logo.dev).
- **SVG da fonti esterne:** vanno sanificati prima dell'uso. Si rifiutano script, attributi `on*`, `foreignObject`, `javascript:` e riferimenti esterni, con un controllo prima e dopo svgo.

[^code]: `scripts/build-brands.ts` e `scripts/brands/lib.ts`, branch feat/4-catalogo-brand
[^wiki]: Decisione GH-4-d6 della wiki del progetto
