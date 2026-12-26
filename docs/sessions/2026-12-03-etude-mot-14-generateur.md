# Session du 3 décembre 2026 · MOT-14 · CX-01b

| | |
|---|---|
| Fait par | Codex |
| Mission | MOT-14, audit demandé par le chef |
| Branche | `etude/mot-14-generateur` |
| Dernier commit de code | `694fa940` |

## Plan

[Contrat v1.1](../../bench/BENCHMARK_CONTRACT.md) et [corrections CX-04](../../bench/tasks/TASK-CX-04-corrections.md). Corriger les types et la hiérarchie envoyés au service, puis atteindre la tension multi-campus et vérifier chaque témoin.

## Fait et vérifié

- Fusion locale du contrat à `2746a45b` depuis `30cbba4b`.
- `694fa940` encode un enseignement par un entier déterminé par son groupe direct et sa matière. Il ajoute les ancêtres et descendants dans `groupes`, répartit chaque type de salle sur tous les campus lorsque le parc suffit et retente les placements multi-campus difficiles en privilégiant les CM.
- Les suites générateur et vérificateur donnent 24 tests et 1 906 sous-tests réussis. Les témoins tight des échelles S1 à S5, trois nombres de campus et vingt graines, satisfont tous la tolérance et le vérificateur. La suite couvre aussi S6-tight et les schémas JSON.

## État et reprise

CX-01b livré pour relecture. Le bundle `2026-12-03-mot-14-cx01b.bundle` requiert `30cbba4b`. La branche de lot est assemblée dans un dépôt local isolé puisque les métadonnées du dépôt partagé sont en lecture seule. Les nouvelles empreintes d'instances sont liées aux données v1.1.

```powershell
git -C "..\mot-14-banc-solveur" fetch "..\boites\codex\sortie\2026-12-03-mot-14-cx01b.bundle" refs/heads/etude/mot-14-generateur
```

## Prompt de reprise

Reprends CX-01b de MOT-14 sur la branche d’intégration. Lis AGENTS.md, la mission d’équipe, le contrat v1.1, TASK-CX-04 et le rapport de la boîte Codex. Importe le bundle du générateur, relance ses tests avec CX-02 et utilise le générateur corrigé pour la recette CX-03b. Le chef décide de la publication de l’intégration après relecture.
