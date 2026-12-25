# Session du 13 décembre 2026 · VSC-15 · `feat/vsc-15-projets-filiere`

| | |
|---|---|
| Fait par | Codex |
| Module | VSC · Vie scolaire, étape libre |
| Dossier de travail prévu | `..\travaux-planner\vsc-15-projets-filiere` |
| Base lue | `origin/main` à `d1c9bdc9`, coordination à `d968f8d5`, S1 à `1d32682b` |

## Objectif et plan

Préparer la [conception VSC-15](../conception/vie-scolaire/vsc-15-projets-filiere.md) avant le visa du chef. La mission du coordinateur est datée du 13 décembre et figure sur `doc/coordination-2026-12-13-apres-midi`. La migration 0117 est réservée dans le suivi de cette branche.

## Fait

Les huit questions de la mission et leurs propositions sont au § 3 du plan. Le plan couvre le schéma, la séparation de VSC-11, le ciblage, les fichiers S1 et leur garde, le périmètre des jalons, le site, la version C et la démonstration. Plan et fiche sont déposés dans la boîte de sortie pour insertion et commit par le coordinateur.

## Vérifié

Conception relue contre la fiche de mission, les décisions du 13 décembre, le modèle du dépôt, les sources de portée et S1. Étape documentaire, zéro test applicatif exécuté. La création du worktree a échoué sur le verrou de la référence Git du dépôt principal.

## Questions

Les huit réponses attendues du chef sont dans le [plan](../conception/vie-scolaire/vsc-15-projets-filiere.md#3-questions-au-chef). La durée de garde proposée et le rôle des enseignants sont à viser avec la migration.

## État laissé

- VSC-15 → conception rédigée dans la boîte de sortie, visa du chef attendu.
- Le développement commence avec un plan visé et après intégration de S1.

## Reste à faire, dans l’ordre

1. Le coordinateur crée le worktree, place le plan dans `docs/conception/vie-scolaire/` et cette fiche dans `docs/sessions/`.
2. Le chef statue sur les huit propositions et vise le plan. Le coordinateur prépare le commit du plan puis celui de la fiche.
3. Après intégration de S1, reprendre l’étape de code sur le plan visé.

## Commandes pour le chef de projet

Après insertion et commit des documents sur la branche, si le chef choisit de publier le plan en PR :

```powershell
git -C "..\travaux-planner\vsc-15-projets-filiere" push -u origin feat/vsc-15-projets-filiere
gh pr create --base main --head feat/vsc-15-projets-filiere --title "VSC-15 : conception des projets de filière" --fill
```

## Prompt de reprise

```text
Tu reprends VSC-15, Projets de filière, sur feat/vsc-15-projets-filiere dans
..\travaux-planner\vsc-15-projets-filiere. Lis AGENTS.md, docs/plan/README.md,
le suivi, la fiche de mission du coordinateur, cette fiche et
docs/conception/vie-scolaire/vsc-15-projets-filiere.md. La conception est rédigée.
Obtiens le visa du chef sur ses huit propositions, dont la migration 0117, les droits
et la garde. Vérifie l’intégration de S1 et ouvre le lot serveur après le visa.
Le coordinateur tient suivi.md et le chef publie la branche.
```
