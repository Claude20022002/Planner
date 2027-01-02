# Session du 2026-12-04 · MOT-14 / CX-23 · `etude/mot-14-epinglees`

| | |
|---|---|
| Fait par | Codex |
| Chantier | MOT, étude du banc validée par le chef |
| Dossier de travail | `..\travaux-planner\mot-14-epinglees` |
| Base du bundle | `f19e2a84` |
| Dernier commit de code | `2940f29b` |

## Objectif et plan

Exposer le coût C des leçons placées, troisième critère de classement Q37. Suivre le [plan CX-23](../../bench/tasks/TASK-CX-23-objective-placed.md) commité à `f90a10ec`, et préciser le [contrat du banc](../../bench/BENCHMARK_CONTRACT.md#38-épinglées-fautes-héritées-et-planning-partiel-v14).

## Fait

- `2940f29b` ajoute `objective_placed` au rapport d'un partiel valide. La formule de C s'applique aux leçons placées, constante P comprise, en hebdomadaire et avec calendrier. `compare_partials` utilise la valeur du rapport après D4 et D3.
- Pour un planning complet, `rapport.get("objective_placed")` vaut `None`. Le champ est réservé aux partiels valides. Cette forme préserve les rapports complets vérifiés par empreinte.
- Le témoin Java expose le score effectivement utilisé pour classer un partiel. Les deux partiels synthétiques de graine 101 comparent ce score à l'oracle, sur S1 facile hebdomadaire et S2 facile avec jours fermés.

## Vérifié

- `python -m pytest -q --hypothesis-profile=ci bench/kernel bench/moves bench/verifier bench/adapters bench/generator` donne **778 tests et 1 916 sous-tests réussis** en 701,76 s, avec deux avertissements de dépréciation PuLP. Le profil `ci` évite un échec intermittent dû à la vitesse de génération des entrées sur ce poste. Le test de propriétés passe aussi isolément avec le profil par défaut.

- Cas calculé à la main avec un poids de préférence de 7 et un vœu à éviter. Coûts 3 et 7 en hebdomadaire, 6 et 14 sur deux semaines. Le complet coûte respectivement 10 et 20 dans `objective`.
- Le mutant `coutPlace = candidat.cout()`, compilé à part, échoue aux deux cas de `bench/kernel/test_partiels.py::test_cout_des_placees_sur_le_banc`. Il produit 103 contre 96 en hebdomadaire et 1 346 contre 1 238 avec calendrier. Les deux ordres du témoin hebdomadaire `test_ordre_comme_le_verificateur` détectent aussi le mauvais choix.
- ITC-2007 pairs et graines de confirmation 301 à 303 écartés des essais.

## État laissé

CX-23 livré pour recette au coordinateur. Le Git partagé refuse le verrou d'index. Les commits de livraison sont dans un dépôt local isolé et dans le bundle déposé en boîte de sortie. Le dossier de travail partagé conserve les fichiers du lot.

## Reprise et publication

Le coordinateur importe le bundle dans `refs/codex/cx-23`, puis relit la recette avec E1. Après recette et visa d'E1, le chef peut publier la branche du banc et ouvrir la PR vers `main` sur GitHub.

```powershell
git -C mot-14-banc-solveur push -u origin etude/mot-14-banc-solveur
```

## Prompt de reprise

```text
Tu reprends MOT-14 / CX-23 sur etude/mot-14-epinglees, bundle basé sur f19e2a84.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, la fiche
bench/tasks/TASK-CX-23-objective-placed.md et cette fiche de session.
Importe le bundle CX-23 dans refs/codex/cx-23 selon le rapport de boîte.
Vérifie objective_placed et ses deux témoins Java, puis relis la recette E1.
La suite couvre bench/kernel bench/moves bench/verifier bench/adapters bench/generator.
Garde ITC-2007 pairs et les graines de confirmation 301 à 303 scellés.
Passe l'état de la recette au coordinateur et réserve la publication au chef.
```
