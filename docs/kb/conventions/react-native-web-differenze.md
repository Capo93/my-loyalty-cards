---
type: Convention
title: Differenze di react-native-web da gestire con file di piattaforma
description: API React Native/Expo che sul web non funzionano o funzionano diversamente, e come isolarle con file .web.ts.
tags: [react-native-web, cross-platform, expo, project:my-loyalty-cards]
sources:
  - { id: issue, resource: https://github.com/Capo93/my-loyalty-cards/issues/1 }
  - { id: code, resource: https://github.com/Capo93/my-loyalty-cards/tree/feat/1-init-progetto/src/services }
generated: { by: claude-code/devkit-0.2, at: 2026-12-11T21:30:00Z }
status: draft
---

# Differenze di react-native-web da gestire con file di piattaforma

> Non verificato: generato da un agente durante la issue #1 e non ancora rivisto da una persona.

| API | Sul web | Soluzione adottata |
| --- | --- | --- |
| `Alert.alert` | non mostra nulla | `services/confirm.ts` (Alert) + `confirm.web.ts` (`window.confirm`)[^code] |
| `expo-brightness` | non disponibile (`isAvailableAsync` → false) | `services/brightness.web.ts` stub; lo slider si disattiva con un messaggio[^code] |
| `expo-camera` (CameraView + `barcodeScannerSettings`) | supporta la scansione (SDK 58, via `getUserMedia`) | nessuno stub; resta da gestire il permesso negato |
| `router.dismissTo('/')` | funziona anche nello stack web | usato per tornare alla Home dopo il salvataggio |

Regola: il codice specifico per piattaforma sta in `src/services/*.web.ts` (o `*.native.ts`), mai in `if (Platform.OS === 'web')` sparsi nei componenti.

[^issue]: Issue #1, Init progetto
[^code]: Servizi del branch feat/1-init-progetto
