# Session du 2026-12-15 · EXP-10 · `doc/exp-10-mesure-audience`

| | |
|---|---|
| Fait par | agent de Cursor |
| Chantier | EXP |
| Dossier de travail | `..\travaux-planner\exp-10-mesure-audience` |
| Dernier commit | le droit : voir `git log -1` ; le visa du plan : `819905c7` |

## Objectif de la session

Plan de conception d'EXP-10, sans code. Le chef a visé le plan le 15 décembre, 1 h 27, puis le droit le 15 décembre, 10 h 46.

## Plan

[exp-10-mesure-audience.md](../conception/exploitation/exp-10-mesure-audience.md). Plan `e7e4d90b`, retouches `bbf11492`, visa reporté dans `819905c7`. Questions 1, 2, 3, 4, 5, 7, 8, 10, 11 et 12 : proposition retenue. Question 6 : option a, réglage d'école « public mineur », migration 0120 réservée. La direction le décoche avec le droit existant `parametres.modifier`. Question 9 : nous sommes responsables pour améliorer Planner, en plus de l'école pour la sienne. L'arabe du premier usage sera fourni par le chef avant la mise en ligne de l'arabe.

## Fait

| Commit | Contenu |
|---|---|
| `e7e4d90b` | le plan seul |
| `bbf11492` | question 6 : trois options ; question 9 : qui est responsable ; question 3 : les 2 Go sont une recommandation générale |
| `819905c7` | réponses du chef du 15 décembre, 1 h 27, reportées dans le plan. Aucun code |
| voir `git log -1` | la direction décoche « public mineur » avec `parametres.modifier`. Trace au journal. Aucun code |

## Vérifié

Aucun test : pas de code. `node scripts/verifier-neutre.mjs`, relancé après le droit : aucun nom d'école écrit en dur (7 exceptions déjà justifiées). La branche suit encore `origin/main`. Un `git push` sans cible enverrait vers `main`. La commande plus bas nomme la branche.

## Écarts avec le plan

Aucun sur le fond. Les messages de commit portent encore une ligne `Co-authored-by` ajoutée par Cursor. Elle n'est pas dans le texte écrit. Les commits déjà faits ne sont pas réécrits.

## Questions

1. Le juriste dit si l'exemption de consentement tient encore pour le site connecté et l'application. S'il dit non, ces deux surfaces passent à l'accord préalable (désactivées par défaut) et la vitrine reste comme prévu. Le droit est tranché : `parametres.modifier`, la direction.

## État laissé

- EXP-10 → plan complet. Pas de code. Le code attend l'avis du juriste, puis la mesure de la mémoire du serveur.
- Branche non poussée.
- Recette de la version C : elle attend un créneau d'émulateur. Ne pas la commencer avant un message du coordinateur.
- Lot 13t : accepté (`abaf8b85`, `31c87840`).

## Reste à faire, dans l'ordre

1. Avis du juriste sur l'exemption (§ 9, point 2).
2. Mesure de la mémoire libre du serveur (§ 9, point 3).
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
Fait : plan e7e4d90b, retouches bbf11492, visa du chef dans 819905c7.
Le 15 déc. à 10 h 46, la direction décoche « public mineur » avec parametres.modifier
(matrice.js, ligne 61). Chaque changement va au journal : compte, date, nouvelle valeur.
Pas de code. Question 9 = nous responsables pour améliorer Planner, en plus de l'école.
Reste : avis du juriste (§ 9, point 2), mémoire libre du serveur (§ 9, point 3), puis le code.
La recette de C attend un message du coordinateur.
Règles : pas de code hors du plan visé ; git add du fichier nommé ;
jamais de git push nu (la branche suivait origin/main) ; suivi.md et decisions.md non modifiés.
```
