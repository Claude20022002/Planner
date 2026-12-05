# Session du 2026-12-05 · CX-30 · `etude/mot-14-cpsat-declarees`

| | |
|---|---|
| Fait par | Codex |
| Chantier | MOT-14, contribution à MOT-16a E3-3 |
| Dossier de travail | `..\travaux-planner\mot-14-cpsat-declarees` |
| Commit du code | `c60ad849` |

## Objectif

Accepter dans l’oracle CP-SAT les contraintes déclarées nécessaires à la comparaison du benchmark public.

## Plan et réalisation

- [Plan CX-30](../../bench/tasks/CX-30-PLAN.md) validé par le coordinateur le 5 décembre à 19 h 20. Visa consigné dans `72ca3548`.
- `c60ad849` traite les plafonds `SEANCES` et `HEURES`, les trois relations d’ensemble et les plages par leçon ou salle. Chaque formulation a un mode dur et un coût souple pour `core` et `full`.
- Le superviseur et la construction directe partagent les refus. Le message identifie la règle hors périmètre ou la faute déclarée sur les épinglées. Le coût `C` est borné avant l’ajout des coefficients déclarés à l’objectif natif.
- CP-SAT saute la recherche préliminaire de témoin avec ces entrées et laisse les champs de complexité MILP à `null`. HiGHS, CBC et SCIP conservent leur refus des déclarations.

## Vérifications

- Suite complète de `bench` réussie avec **911 tests et 1 916 sous-tests**, en 801,29 s. Deux avertissements de dépréciation proviennent de PuLP. Les 12 tests de refus repassent après la retouche de ponctuation.
- 55 tests ciblés réussis. Les 28 comparaisons couvrent les sept formulations, les deux niveaux et les deux profils. Elles comparent les solutions et la preuve d’optimalité à une énumération scorée par `bench.verifier`.
- 7 mutations, une par formulation, font chacune échouer le test prévu. Les 10 exécutions déterministes sans déclaration conservent leurs empreintes de bout en bout entre `808a4e04` et le code livré.
- Mesures locales à la graine 201, sur trois témoins déclarés vérifiés. À 60 s, CP-SAT renvoie un témoin sur S3-easy avec `C = 711` et une borne à `67`. Les recherches S3-tight et S4-easy se terminent sans témoin. La taille native augmente de 268 à 299 contraintes selon le cas. Le rapport donne les temps bruts, les empreintes et les mesures sur les jumeaux.
- L’implémentation de CX-29 est sur une autre branche et reste à couvrir par la recette combinée du coordinateur.

## État laissé

CX-30 est livrée localement pour recette, dans `2026-12-05-cx-30-code.bundle` sous `refs/codex/cx-30`, avec `808a4e04` comme prérequis. Les commits résident sur la branche de mission dans un dépôt Git local isolé, comme à la livraison du plan. Le coordinateur peut importer le bundle, rejouer la recette sur la branche d’intégration et reporter l’état au suivi. La publication de la branche d’intégration revient ensuite au chef.

## Commandes de reprise

Exécuter ces commandes dans un dossier sous `travaux-planner` qui dispose de `808a4e04`.

```powershell
git bundle verify '..\boites\codex\sortie\2026-12-05-cx-30-code.bundle'
git fetch '..\boites\codex\sortie\2026-12-05-cx-30-code.bundle' refs/codex/cx-30
git log --oneline 808a4e04..FETCH_HEAD
```

Le chef publie la branche d’intégration après la recette du coordinateur.

```powershell
git -C '..\mot-14-banc-solveur' push origin etude/mot-14-banc-solveur
```

## Prompt de reprise

```text
Reprends la recette de CX-30 (CP-SAT et contraintes déclarées) du banc MOT-14.
Lis AGENTS.md, le plan bench/tasks/CX-30-PLAN.md et cette fiche de session.
Importe le bundle 2026-12-05-cx-30-code.bundle par refs/codex/cx-30 après vérification.
Relis en particulier le contrôle des fautes héritées et la concordance du coût C.
Rejoue les tests de bench sur la branche d’intégration avec CX-29. Le rapport dans
la sortie Codex contient les sept mutations et les mesures S3-easy, S3-tight et
S4-easy à la graine 201. Les graines 301 à 303 et les cas ITC-2007 pairs restent scellés.
Le coordinateur relève le suivi après la recette. Le chef publie la branche d’intégration.
```
