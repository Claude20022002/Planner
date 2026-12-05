# Session du 5 décembre 2026 · CX-02 · `fix/cx-02-proprietes`

| | |
|---|---|
| Fait par | Codex |
| Chantier | MOT-14, banc du solveur |
| Dossier de travail | `..\travaux-planner\cx-02-proprietes` |
| Dernier commit avant cette fiche | `cbf2affd` |

## Objectif et plan

Stabiliser le test de propriétés du vérificateur selon le [plan validé par le coordinateur](../conception/moteur/cx-02-proprietes.md), depuis `9e560b55`.

## Fait

- `cbf2affd` limite `@settings(deadline=None)` au test génératif `check` et fixe `(0, 0, 25)` avec `@example`. Ce cas couvre le multiplicateur nul et la capacité égale à l’effectif. Les stratégies et les assertions restent en place, ainsi que le test de performance sur 2 500 leçons.
- Cette fiche est commitée à part. Les deux commits sont livrés par bundle depuis un dépôt Git isolé, car le bac à sable refuse l’écriture du verrou d’index du dossier de travail partagé.

## Vérifié

| Vérification | Résultat |
|---|---|
| Pause unique de 300 ms en mémoire après les assertions de `(0, 0, 25)` sur `9e560b55` | 1 échec avec `FlakyFailure` et `DeadlineExceeded` (303,16 ms pour une limite de 200 ms, puis 1,35 ms à la reprise) |
| Même pause après correction | 1 réussite |
| Graine MOT-16a `190760584096496683925169259459652499722` | 1 réussite |
| Relances sans graine | 20 réussites sur 20 |
| `pytest -q -p no:cacheprovider --basetemp=.local/cx-02-suite bench/public bench/field bench/verifier` | 152 tests et 1 862 sous-tests réussis en 5,67 s |

Hypothesis 6.170.27 et pytest 9.2.0. Les deux essais avec injection ont produit deux avertissements pytest de réécriture d’assertions après le préchargement d’Hypothesis. La trace détaillée de l’incident MOT-16a est perdue, donc sa cause reste incertaine.

## Questions et état laissé

Aucune question ouverte. Le coordinateur a confirmé l’exemple à fixer et le périmètre de cette fiche. CX-02, étape 2, est prête pour sa relecture et son intégration au banc. Si l’échec revient, conserver la sortie complète avant de reprendre le diagnostic.

## Commande pour le chef de projet

Après intégration au banc et feu vert du coordinateur, depuis le dossier `mot-14-banc-solveur` sur `etude/mot-14-banc-solveur`.

```powershell
git push origin etude/mot-14-banc-solveur
```

## Prompt de reprise

```text
Reprends CX-02, étape 2, sur fix/cx-02-proprietes dans ..\travaux-planner\cx-02-proprietes.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, le plan validé
docs/conception/moteur/cx-02-proprietes.md et cette fiche.
Le correctif cbf2affd et la fiche sont dans le bundle CX-02, réf. refs/codex/cx-02.
La pause injectée échoue avant le correctif et passe après. La graine, les 20
relances et la suite de 152 tests et 1 862 sous-tests sont vertes.
Le coordinateur relit et intègre au banc. Si l’échec revient, garde la sortie complète.
Pour toute nouvelle consigne, lis la boîte Codex. Le chef publie la branche du banc.
```
