---
title: D7 — Import: brand riconosciuto per id, poi per nome
type: decision
status: draft
sources: [GH-10]
created: 2026-12-24
updated: 2026-12-24
tags: [decisione, GH-10, import]
description: Un brand del file è quello locale con lo stesso id o, se non c'è, con lo stesso nome normalizzato; i segnaposto si abbinano solo per id.
---

# D7 — Import: brand riconosciuto per id, poi per nome

Decisione presa durante [[GH-10-export-carte]] · decisa da: utente (human:Capo93)

## Context
I brand creati dall'utente hanno id casuali (`custom-…`), diversi su ogni dispositivo. Importando un file da un altro telefono, lo stesso brand avrebbe un id diverso.

## Decision
`planImport` cerca il brand del file:
1. per id, tra catalogo e brand dell'utente;
2. altrimenti per nome normalizzato (senza accenti, maiuscole e spazi doppi), tra catalogo e brand dell'utente; a parità di nome vince il brand dell'utente;
3. altrimenti lo aggiunge, solo se almeno una carta aggiunta lo usa.

I segnaposto ("Brand non disponibile", tutti con lo stesso nome) si abbinano solo per id. Un brand sconosciuto che non è nemmeno nel file diventa un segnaposto, come nel merge del sync.

## Rationale
Senza il confronto per nome ogni import da un altro dispositivo creerebbe doppioni come due "Palestra".

## Alternatives
- Solo per id: più rigido, con doppioni tra dispositivi.

## Consequences
Due brand diversi con lo stesso nome vengono uniti. La self-review ha trovato che i segnaposto venivano abbinati per nome: corretto in `21621b0`.
