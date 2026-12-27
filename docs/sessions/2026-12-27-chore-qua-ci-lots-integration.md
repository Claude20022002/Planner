# Session du 2026-12-27 · QUA · `chore/qua-ci-lots-integration`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.6), coordination Cursor |
| Chantier | aucun : correctif de la CI |
| Dossier de travail | `..\travaux-planner\ci-lots-integration` |
| Dernier commit de code | `5d0fab9d3` |

## Objectif de la session

Voir en un seul passage de CI tous les échecs des tests d'intégration du serveur.

## Plan

[Plan court](../conception/qualite/fix-ci-lots-integration.md), validé par la coordination.

## Fait

- `94be4251e` : le plan.
- `5d0fab9d3` : l'étape lance les trois lots, nomme ceux qui échouent et sort en erreur.

## Vérifié

- Script extrait de `ci-cd.yml`, lancé avec `bash -e` et une fausse commande `npm` : trois lots lancés dans tous les cas ; code 0 si tout est vert ; code 1 avec le lot 1 rouge, le lot 3 rouge, ou les trois.
- Syntaxe YAML relue par un analyseur.
- Reste à la CI de la PR : les vrais lots. Le cas rouge n'a pas été joué sur GitHub.

## État laissé

- Aucune ligne de fonction à changer dans `suivi.md`.

## Reste à faire, dans l'ordre

1. CI verte sur la PR, puis fusion après la fin du gel de `main`.

## Prompt de reprise

```text
Tu reprends le correctif des lots d'intégration de la CI, sur la branche chore/qua-ci-lots-integration,
dans le dossier ..\travaux-planner\ci-lots-integration.
Lis d'abord AGENTS.md, docs/conception/qualite/fix-ci-lots-integration.md et cette fiche.
Fait : la correction et son essai local. Reste : lire la CI de la PR.
```
