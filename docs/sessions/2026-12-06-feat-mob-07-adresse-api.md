# Session du 2026-12-06 · MOB-07 adresse de l'API · `feat/mob-07-adresse-api`

| | |
|---|---|
| Fait par | Whissy (`WhissyMt`), avec Claude Code (Claude Opus 5.5) |
| Fonction | MOB-07 (issue #379), chantier MOB |
| Dossier de travail | `..\travaux-planner\mob-07-adresse-api` (branche partie de `main` à `0d06663a`) |
| Dernier commit | `9ef1f972` (plan complété), puis cette fiche |

## Objectif de la session

Commencer MOB-07 : l'adresse du serveur n'est plus figée à la construction de l'application. Avant le plan, poser au chef la question de produit (comment l'utilisateur donne l'adresse de son école).

## Plan

[docs/conception/application/mob-07-adresse-api.md](../conception/application/mob-07-adresse-api.md). **Non validé** : le chef répond à la question 1 (produit) et relit la sécurité (§ 7).

## Fait

- `507a221e` (5 déc., 21 h 40) : le plan, avec 12 questions et leurs propositions.
- `9ef1f972` (6 déc.) : plan complété. Il ajoute la grille des règles d'interface au § 7 quater (`regles-interface.md`, sur `origin/doc/etude-planificateurs` jusqu'à #345). La question 3 passe aux boutons-verbes, avec un message d'erreur qui dit quoi faire. La question 12 fixe la base de la branche si #366 n'est pas fusionnée. La question 13 nouvelle : « adresse de l'école » à l'écran.
- Question de produit et points de sécurité posés au chef sur #379 (commentaire du 6 déc.).

## Vérifié

- Plan mesuré sur `origin/main` `0d06663a`, qui n'a pas bougé depuis.
- Aucun code écrit.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Comment l'utilisateur donne l'adresse (produit) | posée sur #379, proposition : champ + lien `iplanner://` qui préremplit, confirmation | en attente (chef) |
| 2 à 13 | Voir le § 3 du plan | | en attente (chef ou coordinateur) |

## État laissé

- État, pour `suivi.md` (le coordinateur le reporte) : MOB-07 → plan écrit et poussé, question de produit posée au chef sur #379, en attente du « validé ».
- Base locale et serveurs : voir la fiche de l'étude du style (`2026-12-05-etude-mob-style-application.md`, sur `etude/mob-style-application`) ; rien de plus pour MOB-07.

## Reste à faire, dans l'ordre

1. Le chef répond à la question 1 et valide le plan (sécurité comprise).
2. Base du code : `main` si #366 est fusionnée, sinon rebaser sur `feat/mob-11-ecrans` (question 12).
3. Les cinq étapes du § 9 du plan, un commit chacune ; PR avec la grille des règles d'interface remplie.

## Commandes

Branche poussée par Whissy. Après une correction :

```powershell
git -C "C:\Users\Z_THINKBOOK\travaux-planner\mob-07-adresse-api" push origin feat/mob-07-adresse-api
```

## Prompt de reprise

```text
Tu travailles pour Whissy (GitHub WhissyMt), collaboratrice de Planner (chef : Claude20022002).
Whissy pousse ses propres branches ; seul le chef fusionne sur main. gh est dans
C:\Users\Z_THINKBOOK\tools\gh\bin (connecté en WhissyMt).
Dossier : C:\Users\Z_THINKBOOK\travaux-planner\mob-07-adresse-api, branche
feat/mob-07-adresse-api. Lis d'abord AGENTS.md, docs/plan/README.md, le plan
docs/conception/application/mob-07-adresse-api.md et cette fiche
(docs/sessions/2026-12-06-feat-mob-07-adresse-api.md).

Fait : plan de MOB-07 (507a221e, complété en 9ef1f972) ; question de produit posée au chef sur #379.
Reste : lire la réponse du chef sur #379 ; reporter les réponses dans le § 3 du plan ; au
« validé », choisir la base (main si #366 est fusionnée, sinon feat/mob-11-ecrans), puis coder
les cinq étapes du § 9, un commit chacune. Aucun code avant le « validé ».

Règles : plan validé avant le code ; questions numérotées avec proposition avant toute
supposition ; jamais git add . ; rien de réel dans le dépôt (public) ; fiche de session
à jour en fin de session ; suivi.md non modifié ; tout écart avec le plan expliqué dans la PR.
```
