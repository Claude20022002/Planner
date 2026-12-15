# Session du 2026-12-15 · EXP-10 · `doc/exp-10-mesure-audience`

| | |
|---|---|
| Fait par | agent de Cursor |
| Chantier | EXP |
| Dossier de travail | `..\travaux-planner\exp-10-mesure-audience` |
| Dernier commit | `bbf11492` (retouches du plan) ; la fiche : voir `git log -1` |

## Objectif de la session

Plan de conception d'EXP-10, sans code. Mission du coordinateur, 15 déc., 1 h 16.

## Plan

[exp-10-mesure-audience.md](../conception/exploitation/exp-10-mesure-audience.md). Plan `e7e4d90b`, retouches du 15 déc. 1 h 22 dans `bbf11492`. En attente du chef. `Filiere.cycle` vaut prépa, licence, ingénieur, master ou executive : ce n'est pas un type d'établissement. Les 2 Go de Matomo sont la recommandation générale de la fiche ; elle ne donne pas de machine plus petite pour un faible trafic.

## Fait

| Commit | Contenu |
|---|---|
| `e7e4d90b` | le plan seul |
| `bbf11492` | question 6 : trois options, et le cas du mineur dans le supérieur ; question 9 : qui est responsable si nous réutilisons les chiffres ; question 3 : les 2 Go sont une recommandation générale |

## Vérifié

Aucun test : pas de code. La branche suit encore `origin/main`. Un `git push` sans cible enverrait vers `main`. La commande plus bas nomme la branche.

## Questions

Elles sont au § 3 du plan. Celles qui bloquent le code : 1, 3, 4, 5, 6, 7, 9, 10, 12.

## État laissé

- EXP-10 → plan relu, trois retouches faites, pas visé par le chef.
- Branche non poussée.
- Lot 13u : code déjà sur `feat/mob-ab-c` (`9db68541`), accepté sur le fond par le coordinateur. La suite mobile reste à lui (0,85 Go libres au moment du code).

## Reste à faire, dans l'ordre

1. Visa du chef sur les trois options des questions 6 et 9, et sur le reste du plan.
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
Fait : plan e7e4d90b, retouches bbf11492, sans code. Questions 1, 3, 4, 5, 6, 7, 9, 10 et 12 bloquent.
Reste : visa du chef, puis seulement le code.
Règles : pas de code hors du plan visé ; git add du fichier nommé ;
jamais de git push nu (la branche suivait origin/main) ; suivi.md et decisions.md non modifiés.
```
