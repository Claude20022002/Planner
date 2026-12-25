# Session du 2026-12-25 · CI de main · `chore/exp-ci-main-sans-annulation`

| | |
|---|---|
| Fait par | Codex |
| Chantier | EXP · bloc A |
| Dossier de travail | `..\travaux-planner\exp-ci-main-sans-annulation` |
| Dernier commit | celui de cette fiche |

## Objectif et plan

Soumettre au coordinateur le [plan court](../conception/exploitation/chore-exp-ci-main-sans-annulation.md) pour que la CI de `main` en cours puisse finir quand d’autres fusions arrivent. Le plan attend son visa avant l’édition du workflow.

## Fait

- `dc48f1a6` — plan court sur la base `f7d758012` (`origin/main`). La condition proposée réserve l’annulation des exécutions en cours aux PR. Le plan décrit le remplacement de l’exécution en attente, les étiquettes des quatre images et l’essai GitHub Actions proposé.

## Vérifié

- Trois workflows lus. Les groupes `ci-`, `vitrine-` et `codeql-` sont distincts. `publier-images` dépend de huit jobs de contrôle et publie quatre images, chacune avec le SHA complet, le SHA court et `main`.
- Neuf fusions visibles dans l’historique de `main`, entre 22 h 39 et 23 h 55 (76 minutes). Les six annulations et le retard d’environ 1 h 30 viennent du coordinateur. Les journaux des exécutions GitHub Actions restent à relever si l’incident doit être documenté plus précisément.
- La [documentation GitHub](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/control-workflow-concurrency#using-concurrency-in-different-scenarios) confirme le comportement de la file par défaut.
- `git diff --cached --check` réussi pour le plan. `node scripts/verifier-neutre.mjs` réussi, avec sept exceptions justifiées. `verifier-sensible.mjs` réussi sur 5 657 fichiers suivis et sur le fichier du commit (huit exceptions listées par le script).
- `actionlint` absent du `PATH`. Zéro exécution GitHub Actions et zéro publication pendant cette étape de conception.

## Questions

| N° | Sujet | Proposition | État |
|---|---|---|---|
| 1 | Condition et file d’attente | Annulation en cours réservée aux PR et une place en attente. | Au visa du coordinateur |
| 2 | Vitrine | Relever les annulations de publication avant de proposer une adaptation. | Au coordinateur |
| 3 | CodeQL | Relever les annulations de l’analyse planifiée et traiter le sujet à part si elles se répètent. | Au coordinateur |
| 4 | Preuve avant fusion | Deux scénarios GitHub Actions sur une branche d’essai sans publication. | Au coordinateur |

## État laissé et reprise

État à reporter par le coordinateur dans `suivi.md` : EXP · CI de `main` → plan écrit, en attente de visa.

1. Le coordinateur tranche les questions et inscrit le visa sur le plan. Commiter le visa seul avant le changement de workflow.
2. Modifier le bloc `concurrency` et son commentaire dans `ci-cd.yml`. Vérifier le diff et préparer l’essai de régression approuvé.
3. Le chef publie la branche et ouvre la PR quand le correctif est prêt. Le chef lance l’essai GitHub Actions si le coordinateur le retient.

## Commandes pour le chef, lorsque le correctif est prêt

```powershell
git -C 'C:\Users\clusa\Desktop\Github Project\travaux-planner\exp-ci-main-sans-annulation' push -u origin chore/exp-ci-main-sans-annulation
gh pr create --base main --head chore/exp-ci-main-sans-annulation --title 'EXP : laisser la CI de main aller au bout' --fill
```

## Prompt de reprise

```text
Reprends EXP · CI de main sur chore/exp-ci-main-sans-annulation dans
..\travaux-planner\exp-ci-main-sans-annulation. Lis AGENTS.md, le plan et le
suivi de Planner, la boîte Codex et docs/conception/exploitation/chore-exp-ci-main-sans-annulation.md.
Plan commité dans dc48f1a6. Vérifie le visa du coordinateur et ses réponses
aux quatre questions. Après le visa commité seul, applique le plan à ci-cd.yml,
vérifie le diff et consigne les preuves demandées. Mets à jour la fiche de
session et dépose le rapport dans boites\codex\sortie. Éditions de suivi.md,
push et commandes gh réservés aux responsables concernés.
```
