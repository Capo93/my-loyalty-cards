---
title: Log della wiki
type: log
description: Storico append-only delle modifiche alla wiki.
---

# Log

Torna all'[[index]].

## 2026-12-11
- **Creazione** (delivery GH-1, `deliver-1-init-progetto`): [[GH-1-init-progetto]], [[implementation-report]], [[architettura-app]], [[codici-a-barre-e-qr]], [[convenzioni-codice]], decisioni da [[GH-1-d1-repo-vuoto-solo-branch-feature]] a [[GH-1-d6-comandi-di-verifica]]. Tutte in `status: draft`, da rivedere.
- **KB**: creata `docs/kb` con 4 concetti non verificati (decisione [[GH-1-d4-kb-locale-non-verificata]]).
- **Aggiornamento**: [[implementation-report]] e [[GH-1-d1-repo-vuoto-solo-branch-feature]]: creati `main` e `develop` su `8f2e074`, draft PR #2 verso `develop`, Blocked → none.

## 2026-12-14
- **Creazione** (delivery GH-4, `deliver-4-catalogo-brand`): [[GH-4-catalogo-brand]], report di implementazione nella stessa cartella, decisioni da [[GH-4-d1-fonti-senza-chiavi]] a [[GH-4-d7-contatto-in-env]]. Tutte in `status: draft`.
- **Aggiornamento**: [[architettura-app]] (catalogo statico, `customBrands`, persistenza v2, brand segnaposto). Era `draft` e non è mai stata verificata da una persona: va rivista.
- **Creazione** (delivery GH-3, `deliver-3-sync-cloud`): [[GH-3-sync-cloud]], report di implementazione nella stessa cartella, decisioni da [[GH-3-d1-librerie-e-web-solo-locale]] a [[GH-3-d5-tombstone-180-giorni]]. Tutte in `status: draft`.
- **Aggiornamento**: [[architettura-app]] (`updatedAt`, tombstone, rotta `/settings`, sezione Sincronizzazione). Va rivista da una persona.

## 2026-12-16
- **Creazione** (branch `feat/ios-bundle-id`, senza ticket): [[avvio-locale-ios]] in `status: draft`. L'avvio su iOS con `expo run:ios` è stato provato dall'utente sul Mac. Il volume `node_modules` del devcontainer non era ancora attivo: va verificato dopo il rebuild del container.
- **Aggiornamento**: [[avvio-locale-ios]]: avvio iOS confermato dall'utente, modifica al devcontainer (volume `node_modules`) committata, script `ios`/`android` di `package.json` ora usano `expo run:*`. Il volume non era ancora montato nel container in uso. Resta `status: draft`.
- **Handoff**: [[avvio-locale-ios]] proposta alla KB locale come `docs/kb/runbooks/expo-ios-build-locale-con-devcontainer.md` (non verificata, decisione GH-1-d4), nel draft PR #7.

## 2026-12-19
- **Delivery GH-8** (branch `feat/8-testflight-logo-brand`, draft PR #9): create [[GH-8-testflight-logo-brand]], il suo `implementation-report.md` e le decisioni GH-8-d1…d5, tutte in `status: draft`. Aggiornate [[architettura-app]] (scorciatoia e generazione delle icone) e [[GH-4-catalogo-brand]] (142 loghi). Nessuna delle due pagine era verificata da una persona.

## 2026-12-21
- **Delivery GH-8, aggiornamento** (branch `feat/8-testflight-logo-brand`, draft PR #9): create le decisioni [[GH-8-d6-targa-logo-larga]], [[GH-8-d7-brandfetch-brand-api]], [[GH-8-d8-colore-dai-pixel-e-dal-sito]] e [[GH-8-d9-correzioni-manuali-catalogo]], tutte in `status: draft`. Aggiornati [[GH-8-testflight-logo-brand]], il suo `implementation-report.md` (sezione del 2026-12-21) e [[GH-4-catalogo-brand]] (fonti dei colori, Brandfetch, uscita esplicita dello script). Nessuna di queste pagine era verificata da una persona.

## 2026-12-24
- **Delivery GH-8, chiusura dell'aggiornamento** (draft PR #9): codice committato (`913d6b8`, `9b88cd5`). Aggiornato l'`implementation-report.md` di [[GH-8-testflight-logo-brand]] con numeri allineati al catalogo, esito della self-review e follow-up. Corretti i numeri in [[GH-8-d7-brandfetch-brand-api]] e [[GH-8-d8-colore-dai-pixel-e-dal-sito]]. Su conferma esplicita dell'utente, [[GH-8-d6-targa-logo-larga]], [[GH-8-d7-brandfetch-brand-api]], [[GH-8-d8-colore-dai-pixel-e-dal-sito]] e [[GH-8-d9-correzioni-manuali-catalogo]] passano a `status: done` con `verified` umano.
- **Handoff**: [[GH-8-d6-targa-logo-larga]], [[GH-8-d7-brandfetch-brand-api]], [[GH-8-d8-colore-dai-pixel-e-dal-sito]] e [[GH-8-d9-correzioni-manuali-catalogo]] proposti alla KB in https://github.com/Capo93/my-loyalty-cards/pull/12
- **Delivery GH-10** (branch `feat/10-export-carte`, draft PR #13): create [[GH-10-export-carte]], il suo `implementation-report.md` e le decisioni GH-10-d1…d6, tutte in `status: draft`. Aggiornate [[architettura-app]] (riga Export, servizi, rotta `/settings`) e [[GH-3-sync-cloud]] (sezione Export nelle Impostazioni): nessuna delle due era verificata da una persona. Aggiornata in `index.md` la frase sullo stato delle pagine, che non era più vera dopo la verifica di GH-8 d6-d9.
- **Delivery GH-10, import** (draft PR #13): aggiornati [[GH-10-export-carte]] e il suo `implementation-report.md` (import, riordino delle Impostazioni, seconda self-review). Create le decisioni [[GH-10-d7-brand-per-id-poi-per-nome]], [[GH-10-d8-codice-senza-spazi]], [[GH-10-d9-import-senza-conferma]], [[GH-10-d10-sezione-unica-e-elimina-nel-sync]], [[GH-10-d11-id-del-file-conservati]] (rivista dopo la self-review) e [[GH-10-d12-selettore-expo-file-system]], in `status: draft`. Aggiornate [[architettura-app]] e [[GH-3-sync-cloud]], non verificate da una persona.
- **Delivery GH-11** (branch `feat/11-condivisione-carta`, draft PR #14): create [[GH-11-condivisione-carta]], il suo `implementation-report.md` e le decisioni GH-11-d1…d6, in `status: draft`. Aggiornate [[architettura-app]] (condivisione, rotta `/add/paste`) e [[GH-10-export-carte]] (link alla condivisione, che riusa `planImport`), non verificate da una persona.
- **fix/xcode-identity**: aggiornata [[avvio-locale-ios]] (identità e firma in Xcode da `app.json`, config plugin `withXcodeIdentity`), non verificata da una persona.
