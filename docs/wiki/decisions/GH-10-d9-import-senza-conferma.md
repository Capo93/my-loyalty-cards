---
title: D9 — Import senza conferma, con riepilogo dopo
type: decision
status: draft
sources: [GH-10]
created: 2026-12-24
updated: 2026-12-24
tags: [decisione, GH-10, import]
description: Scelto il file, l'import parte subito e mostra un riepilogo; non chiede conferma perché non modifica né elimina carte esistenti.
---

# D9 — Import senza conferma, con riepilogo dopo

Decisione presa durante [[GH-10-export-carte]] · decisa da: utente (human:Capo93)

## Context
L'import aggiunge e basta: non sovrascrive e non elimina.

## Decision
Nessuna conferma. Dopo l'import un testo con live region dice quante carte sono state aggiunte, quante erano già presenti, quante erano ripetute nel file e quanti elementi non erano leggibili. Una nota fissa nella sezione spiega le regole.

## Rationale
Una conferma prima di un'operazione che non distrugge niente è un passaggio in più senza beneficio.

## Alternatives
- Conferma con l'anteprima dei numeri prima di importare.

## Consequences
Un import fatto per errore si annulla eliminando a mano le carte aggiunte.
