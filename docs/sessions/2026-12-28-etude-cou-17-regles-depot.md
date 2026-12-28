# Session du 2026-12-28 · COU-17 · `etude/cou-17-regles-depot`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.6), session « Recettes du téléphone » |
| Chantier | COU |
| Dossier de travail | `..\travaux-planner\cou-17-regles-depot` |
| Dernier commit | celui qui porte cette fiche |

## Objectif de la session

Écrire le plan des règles qu'un enseignant pose sur les copies de ses étudiants, demandé par le chef le 28 déc. Aucun code.

## Plan

[cou-17-regles-depot.md](../conception/espace-de-cours/cou-17-regles-depot.md)

## Fait

- Lecture du dépôt d'une copie (serveur, téléphone, site), de la règle de retard et des limites de fichiers.
- Plan écrit : trois règles facultatives, le serveur décide, une règle ne fait que resserrer les limites de Planner.

## Vérifié

- `node scripts/verifier-neutre.mjs` : bon. Aucun test : il n'y a pas de code.

## Questions

Les neuf questions du § 3 du plan, chacune avec sa proposition. Aucune n'a de réponse à ce jour.

## État laissé

- COU-17 → conception à valider par le chef. Identifiant à confirmer par la coordination de VS Code.
- Numéro de migration : à réserver après le « validé ».

## Reste à faire, dans l'ordre

1. Relecture par la coordination, puis réponses et « validé » du chef.
2. Étape 2 du plan (serveur), puis le téléphone après #724, puis le site après COU-16 lot 3.

## Commandes pour le chef de projet

La coordination relit et pousse la branche.

## Prompt de reprise

```text
Tu reprends COU-17 (règles de dépôt posées par l'enseignant) du chantier COU, sur la branche etude/cou-17-regles-depot,
dans le dossier ..\travaux-planner\cou-17-regles-depot.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/espace-de-cours/cou-17-regles-depot.md et cette fiche (docs/sessions/2026-12-28-etude-cou-17-regles-depot.md).
Fait : le plan seul.
Reste : le « validé » du chef, un numéro de migration, puis l'étape 2 (serveur).
Questions en attente : § 3 du plan.
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
