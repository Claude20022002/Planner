# Session du 2026-12-04 · MOT-14 / CX-22b · etude/mot-14-epinglees

| | |
|---|---|
| Fait par | Codex |
| Chantier | MOT, étude du banc validée par le chef |
| Dossier | `..\travaux-planner\mot-14-epinglees` |
| Base | `891925b6` |
| Dernier commit de code | `89662dcd` |

## Objectif et plan

Complément de CX-22 demandé par le coordinateur. Le plan d’intégration est validé à `c9b4b2eb`. La décision Q40 du chef est intégrée au [contrat et au vérificateur](../../bench/BENCHMARK_CONTRACT.md) à `891925b6`. Le noyau s’aligne sur ce verdict. La recette Q39 doit observer le reclassement d’une faute après la pose de la deuxième libre au même instant.

## Fait

- `659a4f55` ajoute la pose et le retrait de la deuxième libre Q39. La seule faute `d_ensemble` devient nouvelle et redevient héritée au retrait.
- `89662dcd` ignore le distanciel pour h12, s01 et s09 dans les deltas hebdomadaire et daté et le recalcul complet. Les épreuves à deux ou trois campus contrôlent chaque compteur et la reprise des voisines présentielles, avec s07 quand une salle reste affectée.

## Vérifié

- `python -m pytest -q bench/kernel bench/moves bench/verifier` donne 503 réussites, 1 862 sous-tests réussis, un échec de couverture et un test ignoré. Le test ignoré, qui demande Hypothesis, passe lorsqu’il est rejoué avec `bench-venv`. Au total, 504 des 505 tests ont réussi.
- Les scores Java et Python coïncident pour les 300 affectations hebdomadaires et les 180 affectations datées. La dernière assertion de couverture de `test_300_affectations` échoue sur s09, devenue nulle pour tous les tirages sous Q40. Les témoins dédiés observent s09 positive sur des voisines présentielles.
- Les cinq mutations réellement compilées sont détectées, dont les trois suppressions du filtre commun à h12, s01 et s09. Les cas ciblés isolent chaque compteur. Le filtre du recalcul de campus déjà rencontré et le plafond Q39 sont aussi éprouvés.
- Les 252 empreintes sans séance distante portant une salle sont identiques à `0265d7a3`, sept stratégies sur 63 exécutions par série, en hebdomadaire, en daté et avec les fenêtres correspondantes. Avec une salle pour M, A–M–B produit h12/s01/s09/s07 de 0/2/2/1 à 2/1/0/1.
- Débit indicatif sur le poste. Les écarts appariés sont de +21,66 % et +7,75 % sur privé 300, de +30,18 % et +5,64 % sur privé 800, à 600 000 puis 3 000 000 coups. Trois paires ont été mesurées à 600 000 coups et une paire à 3 000 000 coups.

## Questions et état laissé

1. Proposition au coordinateur d’autoriser un témoin présentiel déterministe supplémentaire pour la couverture s09 de `test_300_affectations`, en conservant les 300 tirages. Le message de mission demande de laisser le test intact et a motivé la question déposée en boîte de sortie à 10 h 57.
2. Proposition de reprendre la mesure serveur avec les mêmes budgets et empreintes avant la validation d’E1.

CX-22b est livré pour recette, avec un échec de couverture à arbitrer. Le référentiel Git partagé refuse le verrou d’index. Les commits sont livrés dans le bundle local `2026-12-04-cx-22b-q40-noyau.bundle`. Les fichiers sont présents dans le dossier de travail.

## Commande pour le chef de projet

Après recette et validation d’E1, publier la branche du banc depuis `travaux-planner` puis ouvrir la PR vers `main` sur GitHub.

```powershell
git -C mot-14-banc-solveur push -u origin etude/mot-14-banc-solveur
```

## Prompt de reprise

```text
Tu reprends MOT-14 / CX-22b sur etude/mot-14-epinglees, base 891925b6.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md et cette fiche.
Importe le bundle de la boîte de sortie Codex selon le rapport.
Rejoue pytest sur bench/kernel, bench/moves et bench/verifier. Vérifie la
couverture s09 du test hebdomadaire et tranche la question de son témoin.
Mesure le débit sur le serveur et compare les empreintes à 0265d7a3.
Le vérificateur à 891925b6 reste le juge. Soumets la recette d’E1 au chef.
```
