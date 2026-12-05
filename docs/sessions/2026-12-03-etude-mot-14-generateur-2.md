# Session du 3 décembre 2026 · MOT-14 · CX-07

| | |
|---|---|
| Fait par | Codex |
| Mission | MOT-14, audit demandé par le chef |
| Branche | `etude/mot-14-generateur` |
| Dossier de travail | `..\travaux-planner\mot-14-codex-local\cx07\work` |
| Dernier commit de code | `62a4bb9c` |

## Plan

[Supérieur privé simulé](../conception/moteur/mot-14-cx07-superieur-prive.md), [contrat v1.1](../../bench/BENCHMARK_CONTRACT.md) et message du coordinateur du 3 décembre à 02 h 05.

## Fait

- Avance rapide de `9f081809` à `c8dfeefd` depuis l’intégration MOT-14.
- `24b31706` consigne la conception du lot.
- `62a4bb9c` ajoute le prétraitement hors dépôt, les statistiques CB-CTT impaires et l’entrée `private_higher_ed` du générateur avec sa recette.
- Le profil préparé contient 16 plages d’hypothèses et une distribution publique utilisée pour le tirage. Les fourchettes privées restent séparées par périmètre. Les repères du public sont cités dans leur propre périmètre. Les fichiers de validation restent à part.

## Vérifié

- 56 tests et 1 906 sous-tests réussis sur le prétraitement, le générateur et le vérificateur. Les 18 empreintes historiques S1–S6 pour la graine 1 ont été comparées à la branche avant CX-07.
- En recette locale, 225 témoins du supérieur privé pour les trois tailles, les trois tensions et les graines 1 à 25 sont faisables et dans la tolérance de tension. La CLI produit pour 800 étudiants, tight et graine 2, 428 leçons, 45 créneaux, 15 salles sur deux campus et une tension de 0,85037 sans violation dure.
- Le prétraitement a consulté 11 instances CB-CTT impaires, avec 814 cours et 734 cursus. Les fichiers CB-CTT pairs sont restés scellés. Les exports ne contiennent aucun libellé des 17 établissements du supérieur examinés.

## État et questions

CX-07 est livré pour relecture. La simulation dépend fortement des plages d’hypothèses et la validation en établissement reste à établir. La réduction du parc de salles fait partie du scénario de tension. CX-08 attend la fusion du lot sur la branche d’intégration.

## Commandes

Depuis le dossier d’intégration, le coordinateur peut importer le bundle local puis relancer la recette.

```powershell
git fetch "..\boites\codex\sortie\2026-12-03-mot-14-cx07.bundle" refs/heads/etude/mot-14-generateur
..\bench-venv\Scripts\python.exe -Bm pytest -q bench/field/tests bench/generator/tests bench/verifier/tests
```

Le chef publie la branche d’intégration après recette et décision de publication.

```powershell
git push -u origin etude/mot-14-banc-solveur
gh pr create --base main --head etude/mot-14-banc-solveur --title "MOT-14 : audit et banc du solveur" --fill
```

## Prompt de reprise

Tu reprends MOT-14 après CX-07. Lis AGENTS.md, la mission d’équipe MOT-14, le contrat du banc et cette fiche. Importe le bundle et relance le contrôle des neuf configurations du supérieur privé, puis annonce le SHA d’intégration à Codex. Sur `etude/mot-14-adaptateurs`, CX-08 ajoute SCIP à la matrice MILP existante et mesure HiGHS, CBC, SCIP et CP-SAT sur S1-easy, S2-easy, comp05 et comp11 avec un fil, 60 s et la graine 1. Les fichiers CB-CTT pairs restent scellés.
