# Session du 2026-12-22 · EXP (étude) · `etude/exp-revue-dependances`

| | |
|---|---|
| Fait par | agent de Cursor (Grok 4.7) |
| Chantier | EXP · étude hors chantier, demandée par le chef |
| Dossier de travail | `..\travaux-planner\exp-revue-dependances` |
| Dernier commit | celui de cette fiche ; avant elle `0184b710` |

## Objectif de la session

Reprendre la revue des dépendances : constater le verdict du coordinateur, puis, selon le chef, ouvrir le plan du correctif Vite et nginx.

## Plan

Étude, sans code : [etude-exp-revue-dependances.md](../conception/exploitation/etude-exp-revue-dependances.md), § 7.

## Fait

- Boîte Cursor : verdict du 22 déc. 11 h 13 lu, étude **prête**. Message rangé dans `entree/traites/`. Rapport déposé dans `sortie/2026-12-22-1147-exp-revue-dependances-verdict.md`.
- Codex avait déjà intégré la précision bcryptjs (`0184b710`, fiche 6). PR [#595](https://github.com/Claude20022002/Planner/pull/595) à cette tête.
- Réponses du chef (outil de questions, 22 déc.) : ouvrir `fix/exp-vite-nginx` et écrire le plan ; étiquette nginx seule ; garder `^7.1.7` ; mettre à jour `DEPLOIEMENT.md` ; les trois autres plans EXP plus tard.
- Plan du correctif écrit sur l’autre branche (`b41bc061`), pas ici. Aucune dépendance changée. `suivi.md` non modifié.

## Vérifié

- Tête locale et `origin/etude/exp-revue-dependances` : `0184b710`.
- `origin/main` : `61fde397`. `vite` 7.3.7, `nginx:1.27-alpine`.
- CI de #595 relancée après `0184b710` (relevé de 11 h 47, contrôles en cours).
- Aucun test de code : étude seule.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 13 | Suite après le verdict | ouvrir `fix/exp-vite-nginx` et écrire le plan, sans code (chef, 22 déc.) | répondue |

## État laissé

- Revue des dépendances → **relue, prête** (PR #595). Cette fiche est un commit local, à pousser par le chef.
- Correctif Vite et nginx : plan sur `fix/exp-vite-nginx`, **à viser**.

## Reste à faire, dans l’ordre

1. Visa du chef sur le plan Vite et nginx (`docs/conception/exploitation/fix-exp-vite-nginx.md`, branche `fix/exp-vite-nginx`).
2. Code du correctif, après le visa.
3. Silo, puis retrait du Meilisearch de StudyLib, puis QJE-06.
4. Plans des trois fonctions décidées : OSV Maven, SHA des actions, Node 24.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\exp-revue-dependances" push -u origin etude/exp-revue-dependances
```

La PR #595 existe déjà.

## Prompt de reprise

```text
Tu reprends la revue des dépendances (EXP), branche etude/exp-revue-dependances,
dossier ..\travaux-planner\exp-revue-dependances.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
docs/conception/exploitation/etude-exp-revue-dependances.md et cette fiche
(docs/sessions/2026-12-22-etude-exp-revue-dependances-7.md).
Fait : verdict du coordinateur (prête) ; précision bcryptjs déjà commitée
par Codex ; plan Vite et nginx écrit sur fix/exp-vite-nginx (b41bc061).
Reste : visa du chef sur ce plan ; aucun code avant visa ; puis les trois
plans EXP. suivi.md non modifié ; jamais de git push.
```
