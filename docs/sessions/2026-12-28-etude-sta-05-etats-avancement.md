# Session du 2026-12-28 · STA-05, lot D · `etude/sta-05-etats-avancement`

| | |
|---|---|
| Fait par | Claude Opus 5.6, session « Recettes du téléphone » |
| Chantier | STA, non ouvert : conception seule, demandée par le chef |
| Dossier de travail | `..\travaux-planner\sta-etats-avancement` |
| Dernier commit | le commit qui porte cette fiche |

## Objectif de la session

Écrire le plan des états d'avancement de stage (« Oui à tout, écris le plan des états d'avancement », chef, 28 déc.).

## Plan

[sta-05-lot-d-avancement.md](../conception/stages/sta-05-lot-d-avancement.md). Il réunit trois demandes du chef, pour une seule migration : états d'avancement, date limite de l'école, conversation et dépôts sur le téléphone de l'étudiant.

## Fait

- Le plan, en quatre lots. Le premier (téléphone de l'étudiant) ne demande aucune migration.
- La ligne STA-05 du fichier du module.

- Cinq corrections après la relecture de la coordination : D1 est le lot C déjà accepté, clôture figée des stages clos, retrait d'un état non lu (question 12), question 5 à confirmer, date de l'école déplacée.

## Vérifié

Lecture du code seulement : `services/stages/`, routes, modèles, écrans du site et du téléphone. Aucun test lancé, aucun code écrit.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 à 6 | contenu, rythme, retour, retard, lecteurs, téléphone | oui à tout, chef, 28 déc. | closes |
| 5 | le responsable de la filière lit-il aussi les états ? | oui, chef, 28 déc. | close |
| 7 à 12 | date de l'école, fichier, notifications, clôture, ouverture du travail, retrait | oui à tout, chef, 28 déc. | closes |

## État laissé

- État de la fonction, pour `suivi.md` : STA-05 lot D → validé par le chef ; D1 après #714 et #726
- Chantier STA : non ouvert ; migration 0137, inscription dans `suivi.md` demandée le 28 déc.

## Reste à faire, dans l'ordre

1. Migration de D2 : 0137. Vérifier son inscription dans `suivi.md` avant d'écrire D2.
2. Lot D1, après la fusion de #714 et de #726.

## Commandes pour le chef de projet

Aucune : la coordination pousse après relecture.

## Prompt de reprise

```text
Tu reprends STA-05, lot D (états d'avancement de stage) du chantier STA, sur la branche
etude/sta-05-etats-avancement, dans le dossier ..\travaux-planner\sta-etats-avancement.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
docs/conception/stages/sta-05-lot-d-avancement.md et cette fiche
(docs/sessions/2026-12-28-etude-sta-05-etats-avancement.md).
Fait : le plan ; réponses 1 à 12 du chef.
Le chef a validé le plan le 28 déc.
Reste : le lot D1 dès la fusion de #714 et de #726, puis D2 à D4 quand un chantier ouvert se termine.
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
