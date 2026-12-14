---
title: D5 — Eliminazioni come tombstone di 180 giorni
type: decision
status: draft
sources: [GH-3]
created: 2026-12-14
updated: 2026-12-14
tags: [decisione, GH-3, sync]
description: Le carte eliminate diventano tombstone con data, scartati dopo 180 giorni.
---

# D5 — Eliminazioni come tombstone di 180 giorni

Decisione presa durante [[GH-3-sync-cloud]] · decisa da: derivata (issue: vince l'updatedAt più recente)

## Context
Con il solo merge per `updatedAt` una carta eliminata su un dispositivo ricomparirebbe dalla copia di un altro.

## Decision
`deletedCards` registra id e data di eliminazione. Nel merge un tombstone vince se è più recente dell'`updatedAt` della carta. I tombstone più vecchi di 180 giorni (`TOMBSTONE_TTL_DAYS`) vengono scartati.

## Rationale
È la regola last-writer-wins della issue estesa alle eliminazioni, con un limite alla crescita del file.

## Alternatives
- Nessun tombstone: le eliminazioni non si propagano.
- Tombstone senza scadenza: il file cresce per sempre.

## Consequences
Una carta modificata su un altro dispositivo dopo l'eliminazione ricompare. Un dispositivo offline per più di 180 giorni può far ricomparire carte eliminate.
