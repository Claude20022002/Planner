# Session du 2026-12-15 · EXP-10 · `doc/exp-10-mesure-audience`

| | |
|---|---|
| Fait par | agent de Cursor |
| Chantier | EXP |
| Dossier de travail | `..\travaux-planner\exp-10-mesure-audience` |
| Dernier commit | `e7e4d90b` (plan) ; la fiche : voir `git log -1` |

## Objectif de la session

Plan de conception d'EXP-10, sans code. Mission du coordinateur, 15 déc., 1 h 16.

## Plan

[exp-10-mesure-audience.md](../conception/exploitation/exp-10-mesure-audience.md), commit `e7e4d90b`. En attente du chef. Douze questions, chacune avec une proposition. Cinq points lus dans le dépôt : pas de date de naissance dans `Users` ; la vitrine et les envois disent qu'il n'y a pas de mesure ; MySQL du serveur est à 512 Mo ; Matomo publie 2 Go pour l'application.

## Fait

| Commit | Contenu |
|---|---|
| `e7e4d90b` | le plan seul |

## Vérifié

Aucun test : pas de code. La branche suit encore `origin/main`. Un `git push` sans cible enverrait vers `main`. La commande plus bas nomme la branche.

## Questions

Elles sont au § 3 du plan. Celles qui bloquent le code : 1, 3, 4, 5, 6, 7, 9, 10, 12.

## État laissé

- EXP-10 → plan rédigé, pas visé.
- Branche non poussée.
- Lot 13u : code déjà sur `feat/mob-ab-c` (`9db68541`), accepté sur le fond par le coordinateur. La suite mobile reste à lui (0,85 Go libres au moment du code).

## Reste à faire, dans l'ordre

1. Relecture du coordinateur, puis visa du chef.
2. Mesure de la mémoire libre du serveur avant toute image.
3. Le code n'est pas ouvert.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\exp-10-mesure-audience" push -u origin doc/exp-10-mesure-audience
```

Ne pas lancer `git push` seul : la branche suit encore `origin/main`.

## Prompt de reprise

```text
Tu reprends EXP-10, mesure d'audience, sur la branche doc/exp-10-mesure-audience,
dans le dossier ..\travaux-planner\exp-10-mesure-audience.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
le plan docs/conception/exploitation/exp-10-mesure-audience.md
et cette fiche (docs/sessions/2026-12-15-doc-exp-10-mesure-audience.md).
Fait : plan e7e4d90b, sans code. Questions 1, 3, 4, 5, 6, 7, 9, 10 et 12 bloquent.
Reste : relecture du coordinateur, visa du chef, puis seulement le code.
Règles : pas de code hors du plan visé ; git add du fichier nommé ;
jamais de git push nu (la branche suivait origin/main) ; suivi.md et decisions.md non modifiés.
```
