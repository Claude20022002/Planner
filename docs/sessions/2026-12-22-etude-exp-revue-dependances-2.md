# Session du 2026-12-22 · EXP (suite de la revue) · `etude/exp-revue-dependances`

| | |
|---|---|
| Fait par | Codex |
| Chantier | EXP · étude demandée par le chef |
| Dossier de travail | `..\travaux-planner\exp-revue-dependances` |
| Dernier commit | celui de cette fiche, après `a3679eec` |

## Objectif de la session

Remettre l’étude au coordinateur pour relecture et poser au chef les trois questions restées ouvertes dans la [première fiche](2026-12-22-etude-exp-revue-dependances.md).

## Plan

[Revue des dépendances et décisions du chef (§ 7)](../conception/exploitation/etude-exp-revue-dependances.md#7-réponses-du-chef-22-déc-vers-10-h-35-outil-de-questions).

## Fait

- Demande de relecture déposée dans la boîte locale `codex/sortie`, fichier `2026-12-22-1046-exp-revue-dependances-relecture.md`. La demande renvoie le coordinateur aux décisions sur l’ordre des correctifs et sur MOT-04, à reporter dans le registre de décisions et le module MOT.
- Questions 5 à 7 posées au chef. Le § 7 de l’étude donne leur correspondance avec la numérotation du § 6.

## Vérifié

- Le dernier `origin/main` connu (`61fde397`) contient le correctif mysql2 et papaparse #591 (`8220a2e2`). L’étude a été menée sur `f406781f`.
- La branche distante de suivi `origin/etude/exp-revue-dependances` pointe sur `a3679eec` dans les références locales. État des PR indisponible dans cette session, avec `gh` absent et accès à l’API GitHub indisponible.
- Pour la question 7, la recherche de `node:22` sur `origin/main` donne trois étapes Docker (deux dans le backend, une dans le frontend). Les workflows `ci-cd.yml` et `vitrine.yml` fixent aussi Node à 22. Le périmètre exact de la montée doit être confirmé en conception.
- Contrôle des fichiers de l’étude avec `git diff --check origin/main...HEAD`. Les résultats des audits figurent dans la première fiche.

## Questions au chef

| N° | Question et proposition | Réponse |
|---|---|---|
| 5 | Ajouter un contrôle OSV de l’arbre Maven résolu dans la CI, avec le contrôle npm existant. Proposition **oui**, dans une fonction EXP dédiée. | En attente |
| 6 | Figer les actions GitHub par SHA complet. Proposition **oui**, avec mise à jour mensuelle. | En attente |
| 7 | Prévoir une migration groupée vers Node 24 pour les images et la CI. Proposition **oui**, lors de leur prochaine montée de version, avant mars 2027. | En attente |

## État laissé

Revue réalisée et transmise au coordinateur. Verdict et réponses du chef en attente. Le prochain correctif dans l’ordre acté est Vite 7.3.8 et nginx 1.30 du site, sur une branche dédiée après visa du plan. MOT-04 couvre la sortie de Timefold selon le § 7.

## Reste à faire

1. Traiter le verdict du coordinateur.
2. Consigner les réponses du chef aux questions 5 à 7 dans l’étude et dans la fiche.
3. Le coordinateur reporte les décisions dans le registre et le module MOT. Le correctif Vite et nginx suit son propre plan soumis au chef.

## Commandes pour le chef de projet

Depuis le dépôt principal, vérifier si une PR existe, puis pousser la branche et créer la PR si nécessaire.

```powershell
gh pr list --state open --head etude/exp-revue-dependances
git -C '..\travaux-planner\exp-revue-dependances' push -u origin etude/exp-revue-dependances
gh pr create --base main --head etude/exp-revue-dependances --title "EXP : revue des outils et bibliothèques" --fill
```

## Prompt de reprise

```text
Reprends la revue EXP sur etude/exp-revue-dependances, dans
..\travaux-planner\exp-revue-dependances. Lis AGENTS.md, docs/plan/README.md,
docs/plan/suivi.md, docs/conception/exploitation/etude-exp-revue-dependances.md
et docs/sessions/2026-12-22-etude-exp-revue-dependances-2.md.
Lis la boîte Codex pour le verdict du coordinateur. Consigne les réponses du
chef aux questions 5 à 7 (Maven et OSV, SHA des actions, Node 24). Le dernier
origin/main connu contient #591. Le § 7 consigne l’ordre des urgences et la
sortie de Timefold par MOT-04. Pas de code hors plan validé, pas de modification
de suivi.md et jamais de git push.
```
