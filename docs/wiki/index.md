---
title: Wiki — my-loyalty-cards
type: index
description: Catalogo della wiki del progetto my-loyalty-cards.
---

# Wiki — my-loyalty-cards

Le pagine sono `status: draft` (generate da un agente, in attesa di revisione umana) salvo quelle `status: done` con `verified` umano, oggi [[GH-8-d6-targa-logo-larga]], [[GH-8-d7-brandfetch-brand-api]], [[GH-8-d8-colore-dai-pixel-e-dal-sito]] e [[GH-8-d9-correzioni-manuali-catalogo]]. Storico: [[log]].

## Architecture
- [[architettura-app]]: struttura dell'app, rotte, dati e persistenza.
- [[codici-a-barre-e-qr]]: scelta e disegno della simbologia, scansione.

## Conventions
- [[convenzioni-codice]]: convenzioni applicate nel codice (struttura, stile, piattaforme, test).
- [[avvio-locale-ios]]: avvio su simulatore o iPhone con `expo run:ios`, node_modules separati dal devcontainer, Metro a mano.

## Decisions
- [[GH-1-d1-repo-vuoto-solo-branch-feature]]
- [[GH-1-d2-stack-e-dipendenze]]
- [[GH-1-d3-scope-punti-aperti]]
- [[GH-1-d4-kb-locale-non-verificata]]
- [[GH-1-d5-nessun-feature-flag]]
- [[GH-1-d6-comandi-di-verifica]]
- [[GH-3-d1-librerie-e-web-solo-locale]]
- [[GH-3-d2-branch-in-pila-su-gh-4]]
- [[GH-3-d3-ripristino-con-consenso]]
- [[GH-3-d4-solo-plugin-cloud-storage]]
- [[GH-3-d5-tombstone-180-giorni]]
- [[GH-4-d1-fonti-senza-chiavi]]
- [[GH-4-d2-catalogo-e-uso-nell-app]]
- [[GH-4-d3-ordine-e-branch-in-pila]]
- [[GH-4-d4-nessun-feature-flag]]
- [[GH-4-d5-expo-image-e-svgo]]
- [[GH-4-d6-user-agent-wikimedia]]
- [[GH-4-d7-contatto-in-env]]
- [[GH-8-d1-logo-ventaglio-di-carte]]
- [[GH-8-d2-scorciatoia-solo-carta-singola]]
- [[GH-8-d3-nessun-feature-flag]]
- [[GH-8-d4-app-json-android-e-splash]]
- [[GH-8-d5-catalogo-rigenerato-da-script]]
- [[GH-8-d6-targa-logo-larga]]
- [[GH-8-d7-brandfetch-brand-api]]
- [[GH-8-d8-colore-dai-pixel-e-dal-sito]]
- [[GH-8-d9-correzioni-manuali-catalogo]]
- [[GH-10-d1-expo-sharing-e-file-system]]
- [[GH-10-d2-formato-del-sync-senza-tombstone]]
- [[GH-10-d3-sezione-sempre-visibile]]
- [[GH-10-d4-nome-file-con-secondi]]
- [[GH-10-d5-nessun-feature-flag]]
- [[GH-10-d6-senza-config-plugin-expo-sharing]]
- [[GH-10-d7-brand-per-id-poi-per-nome]]
- [[GH-10-d8-codice-senza-spazi]]
- [[GH-10-d9-import-senza-conferma]]
- [[GH-10-d10-sezione-unica-e-elimina-nel-sync]]
- [[GH-10-d11-id-del-file-conservati]]
- [[GH-10-d12-selettore-expo-file-system]]
- [[GH-11-d1-messaggio-da-incollare]]
- [[GH-11-d2-incolla-nel-passo-1]]
- [[GH-11-d3-expo-clipboard]]
- [[GH-11-d4-dati-senza-alias]]
- [[GH-11-d5-regole-dell-import]]
- [[GH-11-d6-nessun-feature-flag]]

## Features
- [[GH-1-init-progetto]]: prima versione dell'app ([[implementation-report]]).
- [[GH-3-sync-cloud]]: sincronizzazione con iCloud e Google Drive; il report è nella cartella della feature.
- [[GH-4-catalogo-brand]]: catalogo dei brand con logo e colore; il report è nella cartella della feature.
- [[GH-8-testflight-logo-brand]]: logo, icone, splash, loghi brand più grandi (185 loghi), colori del catalogo da Brandfetch e dai loghi, scorciatoia nuova carta per TestFlight; il report è nella cartella della feature.
- [[GH-10-export-carte]]: export delle carte in un file JSON con il pannello di condivisione e import che aggiunge solo le carte mancanti, da Impostazioni; il report è nella cartella della feature.
- [[GH-11-condivisione-carta]]: condivisione di una carta come messaggio di testo da incollare in Nuova carta; il report è nella cartella della feature.

## Knowledge base del team
La KB locale è in `docs/kb` (formato OKF, contenuti non verificati, [[GH-1-d4-kb-locale-non-verificata]]).
