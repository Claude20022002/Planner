# Session du 2026-12-04 · MOT-14 / CX-24 · `etude/mot-14-epinglees`

| | |
|---|---|
| Fait par | Codex |
| Chantier | MOT, recette E1 du banc |
| Dossier de travail | `..\travaux-planner\mot-14-epinglees` |
| Base du bundle | `2b253790` |
| Commit de code | `9e1df721` |

## Objectif et plan

Le contrôle d'un fichier d'arrêt absent ramenait le débit à 36,5 % de la référence sur le serveur. La fiche corrective est dans `bench/tasks/TASK-CX-24-arret-par-intervalle.md`, au commit `3fc9ecf5` de `etude/mot-14-banc-solveur`.

## Fait

- `9e1df721` espace les lectures du fichier dans `Execution.continuer()` de 50 ms. La boucle réutilise son horloge monotone pour que le délai dépende du temps écoulé, même si le débit varie. Elle vérifie `--idle-seconds` à chaque coup.
- `arretDemande()` lit le fichier à chaque appel hors boucle. Une détection avant la construction reste prise en compte au prochain appel de `continuer()`.

## Vérifié

- Les quatre tests de `bench/kernel/test_arret.py` passent. L'empreinte Java est identique sur 100 000 coups de recuit avec et sans `--stop-file` pointant vers un fichier absent.
- La sonde crée le fichier après avoir observé un coup de recuit et mesure 14,939 ms jusqu'au retour du recuit. Dans une copie isolée, `test_arret_demande_pendant_le_recuit` échoue au seuil de 200 ms lorsque la lecture périodique de `continuer()` est retirée.
- `python -m pytest -q --hypothesis-profile=ci bench/kernel bench/moves bench/verifier bench/adapters bench/generator` donne 780 tests et 1 916 sous-tests réussis en 847,30 s, avec deux avertissements de dépréciation PuLP. Le mutant a été compilé dans une copie pendant cette suite, qui a utilisé le noyau corrigé du dossier de travail.
- Les instances ITC-2007 paires et les jeux de confirmation des graines 301 à 303 sont restés scellés.

## État laissé et reprise

CX-24 livrée par bundle pour recette E1. Les commits sont dans un Git local isolé et le dossier partagé contient les fichiers de livraison. Le coordinateur importe le bundle dans `refs/codex/cx-24` et rejoue la mesure sur le serveur sur 15 paires alternées, privé 800, graine 201, 3 000 000 coups. La recette demande des empreintes identiques et un débit médian d'au moins 95 % de la référence sans fichier d'arrêt.

Après recette et intégration, le chef peut publier le résultat sur la branche de la PR #331 si elle reste le point d'intégration du banc.

```powershell
git -C mot-14-recherche push -u origin etude/mot-14-recherche
```

## Prompt de reprise

```text
Tu reprends MOT-14 / CX-24, recette E1, sur etude/mot-14-epinglees.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, cette fiche et
git show 3fc9ecf5:bench/tasks/TASK-CX-24-arret-par-intervalle.md.
Importe le bundle CX-24, basé sur 2b253790, dans refs/codex/cx-24.
Rejoue la mesure stop de mesure_e1.py, privé 800, graine 201,
3 000 000 coups et 15 paires alternées. Vérifie les empreintes et la médiane ≥ 95 %.
Garde scellés ITC-2007 pairs et les jeux de confirmation des graines 301 à 303.
Consigne la recette et transmets le résultat au chef pour décision d'intégration.
```
