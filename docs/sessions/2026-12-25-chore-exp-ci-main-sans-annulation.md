# Session du 2026-12-25 · CI de main · `chore/exp-ci-main-sans-annulation`

| | |
|---|---|
| Fait par | Codex |
| Chantier | EXP · bloc A |
| Dossier de travail | `..\travaux-planner\exp-ci-main-sans-annulation` |
| Dernier commit | celui de cette fiche |

## Objectif et plan

Laisser finir la CI de `main` en cours quand d’autres fusions arrivent, selon le [plan court](../conception/exploitation/chore-exp-ci-main-sans-annulation.md) visé par le coordinateur le 25 décembre à 1 h 25.

## Fait

- `dc48f1a6` — plan court sur la base `f7d758012` de `main`.
- `25d4ad783` — visa du coordinateur, réponses aux quatre questions et protocole de vérification sur la PR et `main`.
- `ab752a29` — `cancel-in-progress` limité aux événements `pull_request` dans `ci-cd.yml`. Pour `main`, une exécution en cours peut finir et une seule peut attendre.

## Vérifié

- Le diff du workflow par rapport à `origin/main` contient un seul bloc modifié, avec trois lignes ajoutées et deux retirées. `git diff --check` et le contrôle du diff indexé ont réussi.
- PyYAML 6.0.3 a lu les deux versions. Les deux déclencheurs et les neuf jobs sont identiques, dont la condition qui réserve `publier-images` aux poussées sur `main`.
- `node scripts/verifier-neutre.mjs` a réussi (sept exceptions justifiées). `node scripts/verifier-sensible.mjs` a réussi sur 5 658 fichiers suivis et sur le fichier indexé pour chacun des deux commits (huit exceptions justifiées).
- GitHub documente l’expression conditionnelle et le remplacement de l’unique exécution en attente. [Documentation GitHub Actions](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/control-workflow-concurrency#using-concurrency-in-different-scenarios)
- `actionlint` absent du `PATH` et du dossier d’outils hors ligne. Les deux vérifications en conditions réelles restent à faire sur GitHub Actions.

## Questions

Les quatre réponses sont consignées au § 3 du plan validé. Aucune question ouverte pour ce correctif.

## État laissé et reprise

État à reporter par le coordinateur dans `suivi.md` pour EXP · CI de `main` — code fait, preuves sur la PR et sur `main` à relever par le coordinateur.

1. Le chef publie `ab752a29` et ouvre la PR. Pendant la première vérification, il publie le commit de cette fiche à la demande du coordinateur. Le coordinateur relève l’annulation de la première exécution et l’état ignoré de `publier-images` sur la seconde.
2. Après la fusion par le chef, le coordinateur relève, à la fenêtre de 13 h, les SHA, les résultats des exécutions de `main` et la publication des quatre images par la première exécution. Si nécessaire, le chef annule le changement par un revert de `ab752a29`.

## Commandes pour le chef

```powershell
Set-Location -LiteralPath 'C:\Users\clusa\Desktop\Github Project\travaux-planner\exp-ci-main-sans-annulation'
git push origin ab752a29:refs/heads/chore/exp-ci-main-sans-annulation
gh pr create --base main --head chore/exp-ci-main-sans-annulation --title 'EXP : laisser la CI de main aller au bout' --fill
# Quand la première exécution de la PR est en cours
git push -u origin chore/exp-ci-main-sans-annulation
```

## Prompt de reprise

```text
Reprends EXP · CI de main sur chore/exp-ci-main-sans-annulation dans
..\travaux-planner\exp-ci-main-sans-annulation. Lis AGENTS.md, le plan et le
suivi de Planner, la boîte Codex et docs/conception/exploitation/chore-exp-ci-main-sans-annulation.md.
Le visa est dans 25d4ad783 et le correctif dans ab752a29. Lis cette fiche.
Relève avec le coordinateur les preuves prévues au § 4 du plan, sur la PR
puis sur main à 13 h. Consigne les résultats dans la fiche de session et
dans boites\codex\sortie. Suivi.md relève du coordinateur. Les commandes
de publication et d’ouverture de PR sont réservées au chef.
```
