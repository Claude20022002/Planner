# Session du 2026-12-10 · QUA-15

| | |
|---|---|
| Fait par | Codex |
| Module | QUA, santé de la CI |
| Branche | `fix/qua-15-tests-dates-memoire` |
| Dossier de travail | `..\travaux-planner\qua-15-tests-dates-memoire` |
| Commit du plan | `e3bb0106` |

## Fait

La branche a avancé de `a7e9bd84` à `5d6a4ad8`, la tête locale d’`origin/main` qui contient EDT-06. Le [plan court](../conception/qualite/qua-15-tests-dates-memoire.md) décrit les mesures de départ, la conversion des dates et la preuve au 5 janvier 2027. Il est commité seul.

## Vérifié

Relecture de la configuration Jest, du job Test Backend, du jeu d’essai et du correctif #449. `git diff --cached --check` passe. Les mesures et la suite restent à lancer après le visa. La liste des PR ouvertes n’a pas pu être vérifiée avec `gh`, absent du PATH.

## Questions

Le § « Questions à valider » du plan propose une convention pour l’année scolaire du jeu d’essai et un critère pour accepter une limite de mémoire si une rétention tient à une dépendance.

## État laissé

QUA-15 attend le visa du plan. Les mesures précèdent le correctif. IAG-02 est prévu au lancement suivant.

## Commandes pour le chef après relecture

```powershell
git -C "..\travaux-planner\qua-15-tests-dates-memoire" push -u origin fix/qua-15-tests-dates-memoire
gh pr create --base main --head fix/qua-15-tests-dates-memoire --title "QUA-15 : dates et mémoire des tests d’intégration" --fill
```

## Prompt de reprise

```text
Reprends QUA-15 dans ..\travaux-planner\qua-15-tests-dates-memoire, sur fix/qua-15-tests-dates-memoire.
Lis AGENTS.md, la boîte Codex, la fiche de mission et docs/conception/qualite/qua-15-tests-dates-memoire.md.
Attends le visa, puis relève le tas et compare deux instantanés avant de corriger. Prouve le passage complet au 5 janvier 2027.
Documente les mesures et toute cause applicative avec sa ligne. Travaille dans le périmètre de la mission.
Commite et rédige la fiche de session. Laisse suivi.md au coordinateur et le push au chef.
```
