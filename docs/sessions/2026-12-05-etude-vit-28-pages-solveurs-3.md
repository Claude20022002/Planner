# Session du 2026-12-05 · étude 17 · `etude/vit-28-pages-solveurs`

| | |
|---|---|
| Fait par | Codex |
| Chantier | Étude hors chantier. VIT-28 attend l'ouverture par le chef. |
| Dossier de travail | `..\travaux-planner\etude-vit-28` |
| Dernier commit | Le commit de cette fiche, livré dans le bundle. |

## Objectif de la session

Compléter l'étude 17 avec la lecture des pages publiques et proposer les améliorations que les sources permettent d'étayer.

## Plan

Mission `etude-17-lecture-web` du coordinateur, reçue le 5 décembre à 16 h 55. Les neuf sections suivent le § 6 de [MOT-15](../conception/moteur-planification/mot-15-solveur-vendu.md).

## Fait

- `31379e57`. [Étude 17](../etude-marche/17-pages-solveurs.md) relue sur sources publiques. FET et Untis rejoignent les sept éditeurs de la première lecture.
- Retenu cinq améliorations pour la présentation de Planner Solveur. Les résultats du banc restent attendus de MOT-16.
- Les grilles officielles indexées donnent les tarifs de Prime Timetable et d'aSc. Le sélecteur interactif de Prime n'a pas pu être vérifié. Le PDF du guide et l'accueil indexé indiquent les plafonds par formule.
- Le dossier de travail contient les deux fichiers relus. Git y a refusé la création d'`index.lock`. La demande d'autorisation a échoué. Les commits sont dans la copie locale `etude-vit-28-livraison`, créée à partir de `a9f67abd`.

## Vérifié

- 160 lignes, 9 tableaux de 9 entrées. Chacune a une adresse et la date du 5 décembre 2026. Dans 21 entrées, la mention « non lu » précise un point qui reste à vérifier.
- Cinq propositions P-100 à P-104, chacune rattachée à une source publique. Passe de rédaction unslop, contrôle des tableaux et `git diff --check` terminés.
- Vérifications documentaires uniquement. Aucun test applicatif requis pour les deux fichiers Markdown.

## Questions

| N° | Question | Proposition | État |
|---|---|---|---|
| 1 | Présenter les prix concurrents indexés sur la future page ? | Les conserver dans l'étude. Afficher l'offre Planner. | À trancher par le chef. |
| 2 | Garder FET et Untis dans les références de la future page ? | Les garder pour la conception. Suivre MOT-16 pour les comparaisons chiffrées. | À trancher par le chef. |
| 3 | Nommer Timefold 1.35 et OR-Tools CP-SAT 9.15 ? | Citer les versions effectivement mesurées quand les résultats MOT-16 paraîtront. | À trancher par le chef. |
| 4 | Afficher un montant Planner avant VEN-02 ? | Présenter les offres prévues et publier les montants après VEN-02. | Règle de MOT-15 à reprendre dans le futur plan. |

## État laissé

- Étude 17 relue et livrée par bundle à partir de `a9f67abd`.
- VIT-28 attend l'ouverture du chantier. La fiche de session donne au coordinateur l'état à reporter.

## Reste à faire, dans l'ordre

1. Importer et relire le bundle. La base de PR proposée reste `doc/etude-planificateurs`, dont la tête distante a deux commits de coordination absents de la branche d'étude.
2. Valider le périmètre et ouvrir VIT-28 avant d'écrire le plan de la rubrique. Les mesures et leurs preuves attendent MOT-16.

## Commandes pour le chef de projet

Depuis `etude-vit-28`, après relecture du coordinateur. La commande de publication prend la tête du bundle, même si la branche du dossier est encore à `a9f67abd`.

```powershell
$bundle = (Resolve-Path '..\boites\codex\sortie\2026-12-05-etude-17.bundle').Path
git bundle verify $bundle
git fetch $bundle 'refs/codex/etude-17:refs/codex/etude-17'
git push origin 'refs/codex/etude-17:refs/heads/etude/vit-28-pages-solveurs'
gh pr create --base doc/etude-planificateurs --head etude/vit-28-pages-solveurs --title "Étude 17 sur les pages produit des solveurs" --fill
```

## Prompt de reprise

```text
Tu reprends l'étude 17, hors chantier, sur etude/vit-28-pages-solveurs.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
docs/etude-marche/17-pages-solveurs.md et cette fiche.
La seconde lecture couvre neuf éditeurs, dont FET et Untis, et livre cinq propositions
documentées. Le bundle 2026-12-05-etude-17.bundle contient la tête refs/codex/etude-17
et attend la relecture du coordinateur. La base requise est a9f67abd.
Vérifie les points restés « non lu » si leurs sources deviennent accessibles.
Le chef tranche les questions de cette fiche et l'ouverture de VIT-28.
Laisse les chiffres de comparaison au protocole MOT-16.
```
