# Session du 2026-12-28 · Vœux des enseignants et moteur · `etude/edt-voeux-enseignants`

| | |
|---|---|
| Fait par | Claude Opus 5.6, session « Recettes du téléphone » |
| Chantier | EDT et MOT, étude seule, demandée par le chef |
| Dossier de travail | `..\travaux-planner\edt-voeux-enseignants` |
| Dernier commit | le commit qui porte cette fiche |

## Objectif de la session

Dire ce que le moteur fait des disponibilités et des vœux, et ce qu'il manque pour réorganiser.

## Plan

[edt-voeux-enseignants.md](../conception/emploi-du-temps/edt-voeux-enseignants.md), validé par le chef le 28 déc.

## Fait

- L'étude, en quatre lots. Le premier corrige un défaut de `main` : un vœu daté pèse sur toute la période.

## Vérifié

Lecture du code et des tests seulement. Aucun calcul, aucun test lancé. Le défaut du vœu daté est lu, pas rejoué.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 à 5 | vœu daté, préféré, à éviter, message, moment | oui à tout, chef, 28 déc. | closes |
| 6 | vacataire disponible sur une partie de la période | | au chef |

## État laissé

- État de la fonction, pour `suivi.md` : étude validée par le chef, identifiant à attribuer

## Reste à faire, dans l'ordre

1. Relecture par la coordination.
2. V1, qui ne dépend de rien ; V2 à V4 après la fusion d'EDT-09 E7 et de P2, et de #730.

## Commandes pour le chef de projet

Aucune : la coordination pousse après relecture.

## Prompt de reprise

```text
Tu reprends l'étude des vœux des enseignants (EDT, MOT), sur la branche etude/edt-voeux-enseignants,
dans le dossier ..\travaux-planner\edt-voeux-enseignants.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
docs/conception/emploi-du-temps/edt-voeux-enseignants.md et cette fiche
(docs/sessions/2026-12-28-etude-edt-voeux-enseignants.md).
Fait : l'étude. Reste : le lot V1 (validé le 28 déc.), puis V2 à V4 après la fusion du réajustement.
Règles : pas de code hors du plan validé ; MOT-14 reste en pause, les poids ne changent pas ;
questions avant toute supposition ; fiche à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
