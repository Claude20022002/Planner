# Session du 2026-12-04 · MOT-14 / CX-21 · `etude/mot-14-epinglees`

| | |
|---|---|
| Fait par | Codex |
| Chantier | MOT, étude du banc demandée par le chef |
| Dossier de travail | `..\travaux-planner\mot-14-epinglees` |
| Commit du lot | `1da1192a` sur `dd44ac70` |

## Objectif et plan

Première moitié d’E1. Le chef a validé le plan dans
`etude/mot-14-integration-noyau` à `c9b4b2eb`
(`docs/conception/moteur-planification/mot-14-integration-noyau.md`, § 2 bis et E1).
Le vérificateur suit le § 3.8 de [BENCHMARK_CONTRACT.md](../../bench/BENCHMARK_CONTRACT.md),
avec la précision `d665e38d` sur la branche d’intégration du banc.

## Fait

- Le vérificateur conserve les totaux durs et rend la part héritée par code, le nombre de leçons non placées et le statut du partiel. Un créneau épinglé inconnu est refusé. Une épinglée dont la salle est hors liste occupe ses enseignants et ses groupes, sans salle.
- Le générateur greffe sept variantes sur un témoin hebdomadaire et publie leurs décomptes hérités dans `meta.planted_inherited_violations`. Le CLI accepte ces variantes.
- Les six adaptateurs existants signalent le refus v1.4 pour ces instances. Les épinglées saines au format historique restent acceptées.
- Le dépôt partagé refuse la création d’`index.lock`. Les commits locaux sont livrés par `2026-12-04-cx-21-verificateur.bundle`, dans la boîte de sortie de Codex.

## Vérifié

- `..\bench-venv\Scripts\python.exe -B -m pytest -p no:cacheprovider -q bench/verifier bench/generator bench/adapters` → **388 réussis, 1 916 sous-tests**, deux avertissements de dépréciation PuLP. Le premier passage avait rencontré le contrôle de lenteur Hypothesis, qui est passé au relancement.
- **6 mutants sur 6** tués. **693 témoins** vérifiés, sept variantes pour chacune des graines 1 à 99.
- **581 rapports historiques** identiques à ceux de `dd44ac70` après tri des clés et retrait des quatre nouveaux champs. Le corpus comporte 132 scénarios nommés, 12 calendriers, 10 variantes, 400 tirages bruités et 27 instances synthétiques du supérieur privé.
- La comparaison de compatibilité couvre le corpus synthétique indiqué. Aucune campagne sur le serveur.

## Question close

Pour `EN_MEME_TEMPS`, l’occurrence met en cause la leçon sans vis-à-vis et toutes les leçons placées du côté opposé. La réponse du coordinateur précise que l’intégralité du paquet se juge sur ses leçons libres. Les trois cas demandés et le mutant correspondant passent.

## État laissé

CX-21 livré pour recette. Le coordinateur relit le bundle et l’intègre après la précision `d665e38d`. Le chef garde la validation du jalon E1 après CX-22 et la recette d’intégration.

## Commandes pour le chef de projet

Après recette et intégration du jalon E1, depuis `travaux-planner` :

```powershell
git -C mot-14-banc-solveur push -u origin etude/mot-14-banc-solveur
```

## Prompt de reprise

```text
Tu reprends MOT-14, première moitié d’E1. Lis AGENTS.md, cette fiche et le § 3.8
de BENCHMARK_CONTRACT.md sur etude/mot-14-banc-solveur, précision d665e38d incluse.
Vérifie le bundle CX-21 dans boites/codex/sortie et intègre ses deux commits après cette précision.
Rejoue pytest sur bench/verifier, bench/generator et bench/adapters.
Ensuite, poursuis CX-22 et la recette E1. Garde les graines 301 à 303 et les ITC pairs scellés.
```
