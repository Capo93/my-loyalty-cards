---
title: D3 — Scope dei punti aperti della issue
type: decision
status: draft
sources: [GH-1]
created: 2026-12-11
updated: 2026-12-11
tags: [decisione, GH-1]
description: Nel primo rilascio entrano Modifica, conferma dell'Elimina, stati vuoti e Home in ordine alfabetico; il resto dei punti aperti è rinviato.
---

# D3 — Scope dei punti aperti della issue

Decisione presa durante [[GH-1-init-progetto]] · decisa da: persona (scelta tra le opzioni proposte)

## Context
La issue #1 elenca nove punti aperti non disegnati nel mockup: Modifica, conferma dell'Elimina, gift card e punti, loghi, stati vuoti, ordinamento, luminosità automatica, iCloud/Wallet, tema scuro.

## Decision
Inclusi: schermata Modifica (alias, numero, formato; il brand resta fisso), conferma dell'Elimina con alert di sistema (`window.confirm` sul web), stati vuoti (nessuna carta, ricerca senza risultati, codice non riconosciuto), Home in ordine alfabetico. Rinviati: saldo di gift card e punti, loghi reali (il riquadro "Aggiungi logo" è visibile ma disattivato), backup iCloud e Apple Wallet, tema scuro, luminosità al massimo in automatico.

## Rationale
Senza Modifica ed Elimina funzionanti i due bottoni della sovraimpressione non avrebbero seguito, e gli stati vuoti sono necessari al primo avvio. Gli altri punti richiedono decisioni di prodotto o integrazioni native più ampie.

## Alternatives
- Solo le 8 schermate disegnate: Modifica ed Elimina sarebbero rimaste senza seguito.
- Tutti i punti aperti: scope troppo ampio per un primo rilascio.

## Consequences
I punti rinviati sono nei follow-up del report di [[GH-1-init-progetto]].
