# Session du 3 décembre 2026 · MOT-14 · CX-03b

| | |
|---|---|
| Fait par | Codex |
| Mission | MOT-14, audit demandé par le chef |
| Branche | `etude/mot-14-adaptateurs` |
| Dernier commit de code | `5dce0621` |

## Plan

[Contrat v1.1](../../bench/BENCHMARK_CONTRACT.md) et [corrections CX-04](../../bench/tasks/TASK-CX-04-corrections.md). Refaire le modèle CP-SAT, vérifier son objectif et ses bornes, puis rejouer les cas d'acceptation dans leur délai.

## Commits

- Contrat `2746a45b` et générateur corrigé `9f081809` intégrés depuis `0654b100` par avances rapides.
- `21b03a5d` sépare les décisions de créneau et de salle, crée les intervalles de non-chevauchement et borne les termes de l'objectif. Il arrondit les bornes natives avec `ceil(B - 1e-6)`.
- `5dce0621` ajoute une recherche de témoin temporel aux instances d'au moins 250 leçons sans indice initial, lorsque les classes de salles sont identiques ou disjointes sur un même campus. La solution vérifiée sert d'indice au modèle complet dans le délai du même appel.

## Vérifié

- Suites générateur, vérificateur et adaptateurs. 43 tests et 1 916 sous-tests réussis en 115,01 s. Deux avertissements de dépréciation proviennent de l’import d’OR-Tools sous Python 3.13. Les cas énumérés couvrent les profils core et full. Les régressions couvrent aussi les longs trajets, les salles à campus nul, les rangs répétés, l'arrondi et l'indice construit par CP-SAT.
- Recette core, graine 1, limite externe de 60 s par appel. Chaque cellule a livré un témoin vérifié. S1-easy à huit fils a prouvé l'optimum 72, sous le seuil de 337.
- S3-tight a d'abord terminé `unknown`. Après ajout de la recherche temporelle, il livre un témoin en 10,40 s, avec C = 1 990 et B = 0. Les huit modèles temporels et de salles des autres instances sont identiques entre les deux commits selon leurs représentations CP-SAT sérialisées.

## État laissé et reprise

CX-03b livré pour relecture. Le rapport en boîte contient les onze mesures. Le bundle `2026-12-03-mot-14-cx03b.bundle` requiert `0654b100` et contient le générateur corrigé en amont. Le dépôt partagé a ses métadonnées en lecture seule, d'où le dépôt local isolé.

```powershell
git -C "..\mot-14-banc-solveur" fetch "..\boites\codex\sortie\2026-12-03-mot-14-cx03b.bundle" refs/heads/etude/mot-14-adaptateurs
```

## Prompt de reprise

Reprends MOT-14 à R2 sur la branche d'intégration. Lis AGENTS.md, la mission d'équipe, le contrat v1.1, TASK-CX-04 et les deux rapports Codex. Importe les bundles dans l'ordre CX-01b puis CX-03b. Relance pytest sur les trois lots et la recette CP-SAT ciblée. Confirme les bornes obtenues avant de figer le protocole et de soumettre la branche d'intégration au chef.
