# Session du 2026-12-22 · EXP · `etude/exp-revue-dependances`

| | |
|---|---|
| Fait par | Codex |
| Chantier | EXP · étude demandée par le chef |
| Dossier de travail | `..\travaux-planner\exp-revue-dependances` |
| Dernier commit | celui de cette fiche, après `49c88863` |

## Objectif de la session

Vérifier la consignation des réponses 5 à 7 et relever le verdict du coordinateur.

## Plan

[Revue EXP, § 7](../conception/exploitation/etude-exp-revue-dependances.md#7-réponses-du-chef-22-déc-outil-de-questions). Chaque suite attend le visa de son plan. Le correctif Vite et nginx et la sortie de Timefold par MOT-04 relèvent du chef.

## Fait

- Cursor a consigné les réponses du chef dans l’étude (`dd58746f`) puis dans sa [fiche de session](2026-12-22-etude-exp-revue-dependances-3.md) (`49c88863`).
- Codex a vérifié leur concordance avec le § 7 et avec le rapport Cursor du 22 décembre à 11 h dans la boîte locale. À la lecture de la boîte Codex, la demande de relecture de 10 h 46 attendait encore le verdict EXP. Le message EDT-03 relève de sa propre session.

## Questions

| N° | Réponse du chef | État |
|---|---|---|
| 5 | Contrôler l’arbre Maven résolu avec OSV-Scanner dans la CI, avec le contrôle npm existant. | Consignée, plan à faire viser |
| 6 | Figer les actions GitHub par SHA complet et mettre les références à jour chaque mois. | Consignée, plan à faire viser |
| 7 | Monter ensemble les images Node et la CI vers Node 24 avant mars 2027. | Consignée, plan à faire viser |

## Vérifié

- `origin/main` local (`61fde397`) contient #591 (`8220a2e2`). L’étude décrit le relevé de la branche `f406781f` et la correction arrivée sur `main`.
- Le périmètre Node relevé sur `origin/main` couvre trois étapes Docker et deux workflows.
- `git diff --check origin/main...HEAD` réussi. Le diff de la branche contient uniquement l’étude et les fiches de session. Aucun test de code pour cette reprise documentaire.
- Cursor signale la PR [#595](https://github.com/Claude20022002/Planner/pull/595). Codex n’a pas pu vérifier son état en direct, avec `gh` absent et l’accès GitHub indisponible.

## État laissé

Étude et réponses consignées. Verdict du coordinateur en attente dans la boîte Codex. Le prochain correctif prévu par le § 7 porte sur Vite 7.3.8 et nginx 1.30, avec son plan soumis au chef sur une branche dédiée. Le coordinateur tient `suivi.md` et reporte les décisions vers le registre et le module MOT.

## Commandes pour le chef de projet

Depuis le dépôt principal, pour la PR #595 déjà signalée.

```powershell
gh pr view 595
git -C '..\travaux-planner\exp-revue-dependances' push -u origin etude/exp-revue-dependances
```

## Prompt de reprise

```text
Reprends la revue EXP sur etude/exp-revue-dependances dans
..\travaux-planner\exp-revue-dependances. Lis AGENTS.md, le plan, suivi.md,
le § 7 de docs/conception/exploitation/etude-exp-revue-dependances.md et
docs/sessions/2026-12-22-etude-exp-revue-dependances-4.md. Les réponses 5 à 7
sont consignées. Lis la boîte Codex et traite le verdict du coordinateur.
Respecte l’ordre du § 7, le visa de chaque plan et l’interdiction de modifier
suivi.md sur la branche ou de pousser.
```
