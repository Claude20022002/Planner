# Session du 2026-12-11 · MOB-ab-c · `feat/mob-ab-c`

| | |
|---|---|
| Fait par | Cursor |
| Chantier | MOB |
| Dossier de travail | `..\travaux-planner\mob-ab-c` |
| Dernier commit | `adc6efe8` |

## Objectif de la session

Lire la boîte. Reporter le visa de la section 13, puis coder M5.

## Plan

[docs/conception/application/mob-ab-c-bibliotheque-stage.md](../conception/application/mob-ab-c-bibliotheque-stage.md), section 13. Visée par le coordinateur le 11 déc., avec les ajouts 1 à 7.

## Fait

- `74dbd13f` — ligne « Validé : coordinateur, 11 déc. (avec ajouts 1 à 7) » et les sept ajouts reportés dans la section. Aucun code.
- `adc6efe8` — M5 : la liste vient de `GET /api/justificatifs/absences?du=&au=` ; le taux de présence n'est plus dessiné ; dépôt photo (appareil ou galerie) ou PDF ; copie locale effacée après l'envoi, à l'abandon et à la fermeture ; tuile Absences masquée sur un 404 sans code ; lien `/absences` ouvre `/etudes/absences`.
- `suivi.md` n'est pas modifié. Pas de `git push`.
- `package.json`, `package-lock.json` et `app.json` ne changent pas : `expo-document-picker` et `expo-image-picker` étaient déjà là. `app.json` laisse `cameraPermission` à `false` sur le greffon image-picker ; l'appareil du scan (`expo-camera`) déclare déjà l'appareil photo. L'autorisation est demandée au moment du geste.

## Vérifié

- `npm test` dans `mobile/` : **90 suites, 618 tests verts**.
- `npx eslint` sur les fichiers de M5 : vert. Les avertissements déjà présents de `i18n.js` restent.
- `node scripts/verifier-neutre.mjs` : aucun nom d'école écrit en dur.
- Metro : `npx expo start --clear --port 8081` depuis `mobile/`. Le surveillant a démarré. Le paquet Android est construit : `Android Bundled 98881ms`, 2810 modules. Aucune erreur pdf.js.
- Émulateur `hestim_pixel` relancé (il était éteint). Expo Go ouvre l'écran « Adresse de l'école ». Les écrans Absences et Dépôt ne sont pas capturés : aucune session d'école n'est ouverte sur cet appareil. Captures : `boites\cursor\sortie\2026-12-11-mob-ab-c-m5\`.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | La tuile Absences et `(onglets)/etudes.jsx` | oui, la tuile seulement | tranchée (ajout 1) |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : MOB-ab-c → M5 codé en local (`adc6efe8`, visa `74dbd13f`). Pas poussé.
- `suivi.md` n'est pas modifié. Pas de `git push`.
- Metro tourne sur le port 8081. L'émulateur `hestim_pixel` est allumé, sur l'écran d'adresse.

## Reste à faire, dans l'ordre

1. Captures des écrans Absences et Dépôt, avec une session d'école fictive et la fonction ouverte.
2. Brancher « Liens de l'école » quand le coordinateur le dira (S3, `feat/bib-liens-ecole`).

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mob-ab-c" push origin feat/mob-ab-c
```

## Prompt de reprise

```text
Tu reprends MOB-ab-c (mob-ab-c) du chantier MOB, sur la branche feat/mob-ab-c,
dans le dossier ..\travaux-planner\mob-ab-c.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/application/mob-ab-c-bibliotheque-stage.md
(section 13 visée, 74dbd13f) et cette fiche
(docs/sessions/2026-12-11-feat-mob-ab-c-cursor-6.md).
Fait : M5 codé (adc6efe8). Liste du serveur, dépôt photo ou PDF, copie locale
effacée, tuile masquée sur un 404 sans code. Suite mobile : 90 suites, 618 tests.
Metro : paquet Android construit (98881 ms, 2810 modules), port 8081.
Émulateur hestim_pixel allumé, écran Adresse de l'école. Absences non capturées
(aucune session ouverte).
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
