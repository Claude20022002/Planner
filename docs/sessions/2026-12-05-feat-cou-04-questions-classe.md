# Session du 2026-12-05 · COU-04 · `feat/cou-04-questions-classe`

| | |
|---|---|
| Fait par | Codex |
| Chantier | COU, ouvert par le chef le 5 décembre |
| Dossier de travail | `..\travaux-planner\cou-04-questions-classe` |
| Dernier commit de conception | `2fe42a1b` |

## Objectif de la session

Traiter la mission `cou-04-plan` du coordinateur, datée de 21 h 48. Concevoir les questions partagées de la classe et les soumettre au chef.

## Plan

[COU-04 · Questions partagées de la classe](../conception/espace-de-cours/cou-04-questions-classe.md), en attente du visa du chef. Le § 3 donne les douze questions à arbitrer.

## Fait

- `2fe42a1b` ajoute le plan seul sur `0d06663a`. La conception décrit les droits dans une classe et ses sous-groupes, l'échange pédagogique, la modération, la conservation, les mineurs et le parcours sur téléphone.
- Cette fiche complète la livraison. Les deux commits sont dans un dépôt local isolé et livrés par bundle sur `refs/codex/cou-04`. Le dossier de travail est prêt pour l'import en avance rapide.
- Les règles d'interface et le suivi mis à jour ont été lus sur `origin/doc/etude-planificateurs` (`4fdb5262`). COU-12 #380 a été lu à `36c70d3b`, COU-05 à `5b6261dc`.

## Vérifié

- 32 liens relatifs, dont 23 ancres, et 4 références de fichiers sur les branches de travail contrôlés. `git diff --check` sans erreur.
- 12 règles de recette et un parcours complet décrits. Grille RI de 14 points appliquée à chacune des six surfaces, soit 84 cases renseignées.
- Zéro test produit exécuté pour cette session de conception. Les mesures, l'accessibilité exécutée et les résultats de la recette seront consignés dans la PR de réalisation.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Le libellé du module désigne-t-il bien l'échange pédagogique, alors que l'archive EC-7 désigne une banque de quiz ? | Cadrage proposé en Q1 du plan. | Au chef |
| 2 à 6 | Auteurs et portée, identité, signalement, modération et signaux | Voir § 3 du plan. | Au chef |
| 7 à 10 | Conservation, droit applicable, mineurs et exclusion de l'IA | Voir § 3 du plan. | Au chef |
| 11 et 12 | Écrans, réseau et bornes de publication | Voir § 3 du plan. | Au chef |

## État laissé

- COU-04 → conception livrée pour relecture et visa. Chantier COU ouvert, en parallèle des étapes COU-05 et COU-12 suivies séparément.
- La mise en œuvre, le numéro de migration et l'ouverture d'un pilote restent à décider.

## Reste à faire, dans l'ordre

1. Le coordinateur importe le bundle, relit la conception et soumet les douze propositions au chef.
2. Le chef fixe le périmètre par rapport à l'ancien EC-7, tranche les propositions et vise le plan.
3. Le coordinateur reporte le visa, l'état et la réservation de migration. La reprise de réalisation suit une mission dédiée.

## Commandes pour le chef de projet

Depuis le dépôt principal, vérifier et importer si le coordinateur ne l'a pas déjà fait.

```powershell
$p = '..\travaux-planner\cou-04-questions-classe'
$bundle = (Resolve-Path '..\travaux-planner\boites\codex\sortie\2026-12-05-cou-04-plan.bundle').Path
git -C $p bundle verify $bundle
git -C $p fetch --no-tags $bundle refs/codex/cou-04:refs/codex/cou-04
git -C $p merge --ff-only refs/codex/cou-04
```

Si le chef choisit de publier la conception pour relecture, il lance ces commandes après import.

```powershell
git -C $p push -u origin feat/cou-04-questions-classe
gh pr create --draft --base main --head feat/cou-04-questions-classe --title "COU-04 : conception des questions de classe" --fill
```

## Prompt de reprise

```text
Tu reprends COU-04 dans ..\travaux-planner\cou-04-questions-classe, sur
feat/cou-04-questions-classe. Lis AGENTS.md, docs/plan/README.md, le suivi
courant, les règles RI, la boîte Codex, cette fiche et le plan
docs/conception/espace-de-cours/cou-04-questions-classe.md.
Le plan sur 0d06663a est livré dans refs/codex/cou-04. Le chef doit arbitrer
Q1 à Q12 et viser le plan. Q1 distingue le libellé actuel de l'EC-7 ancien.
Après le visa et une mission de réalisation, fais réserver le numéro par
le coordinateur. Prépare l'activation avec l'école selon les conditions
de vie privée et d'éligibilité du plan. Suis la grille RI pour chaque
surface et la recette des deux écoles. Le coordinateur tient suivi.md.
Aucun git push et aucun gh par Codex.
```
