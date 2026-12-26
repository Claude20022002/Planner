# Session du 2 décembre 2026 · MOT-14 · etude/mot-14-generateur

Codex · CX-01 · demande directe du chef, hors chantier · dossier `..\travaux-planner\mot-14-generateur`.

## Objectif et plan

[Mission d'équipe](../plan/missions/mot-14-equipe.md) et [tâche CX-01](../../bench/tasks/TASK-CX-01-generator.md) au point de départ R0 `aaf8f58b`.

## Fait et vérifié

- `a0e3c215` · générateur, interface, cas limites, perturbations, permutations, renommage et contrôles.
- Les 36 témoins S1 à S4 ont passé le contrôle des règles dures du générateur. Les huit variantes S1 et S3 ont chacune une preuve. Deux processus Python ont donné exactement les mêmes octets pour S4-tight, graine 1. S6-tight donne 2 105 leçons, `rho = 0,85`, en 0,781 s.
- `unittest` avec le Python du banc donne 6 réussites et 2 contrôles sautés. Les ACL bloquent les imports de pytest et SciPy et la DLL de rpds utilisée par jsonschema.
- Le dépôt partagé refuse l'écriture de son index. Le commit et cette fiche sont livrés dans `boites\codex\sortie\2026-12-02-mot-14-generateur.bundle` avec R0 comme prérequis.

## Questions au coordinateur

1. Confirmer que l'offre des enseignants exclut les créneaux indisponibles distincts pour calculer `rho_teachers`. Proposition appliquée au lot.
2. Fixer les plages du balayage E3 avant le gel du protocole. Le tirage implémenté couvre 5 à 200 enseignants, 5 à 120 salles, 4 à 6 jours, 6 à 10 créneaux, 0,45 à 0,85 de tension, jusqu'à 15 % d'indisponibilités, jusqu'à 30 % de vœux et 1 à 3 campus. Les poids et le nombre de contraintes sont réglables par dictionnaire.

## État laissé et suite

CX-01 livré pour R1. Le coordinateur importe le bundle, relance pytest sur le poste autorisé, puis vérifie les témoins avec CX-02. La mission prévoit une PR d'intégration unique.

```powershell
git -C "..\travaux-planner\mot-14-banc-solveur" fetch "..\boites\codex\sortie\2026-12-02-mot-14-generateur.bundle" refs/heads/etude/mot-14-generateur
```

## Prompt de reprise

Reprends la recette CX-01 de MOT-14. Lis AGENTS.md, la mission d'équipe, le contrat du banc, la tâche CX-01 et cette fiche. Importe le bundle depuis R0, relance le schéma et le balayage SciPy, confronte les 36 témoins à CX-02 et confirme les hypothèses sur la tension.
