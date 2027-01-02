# Session du 18 décembre 2026 · MOT-14 / CX-31 · `etude/mot-14-cas-reel`

| | |
|---|---|
| Fait par | Codex |
| Chantier | MOT |
| Dossier de travail | `..\travaux-planner\mot-14-cas-reel` |
| Dernier commit de code | `5175dfe4` |

## Objectif et plan

Préparer la comparaison hebdomadaire de deux moteurs par le même service. Le périmètre suit la [conception visée et ses avenants](../conception/moteur-planification/mot-14-cas-reel.md) et la [tâche CX-31](../../bench/tasks/TASK-CX-31-cas-reel.md).

## Fait

- `2a938f46` reprend les scripts et crochets du garde-fou de `main` (`88d722bb`) avant le commit de code.
- `5175dfe4` livre le comparateur, la synthèse par moteur, le lanceur, deux semaines synthétiques avec leurs références fautives et les tests.
- Les compteurs hebdomadaires sont cumulés par répétition. La synthèse publie les médianes, le nombre de témoins attribués et les verdicts. Les minutes de créneaux superposés sont comptées une fois par salle et jour. Les taux utilisent les minutes ou séances cumulées. Les temps sont moyennés sur les semaines où le service fournit une observation. Un relais reste un échec du noyau.
- Les références se lisent dans `reference-wNN.json`, avec repli sur le champ `planted` de `instance-wNN.json`. Lorsque les deux existent, le fichier de référence est prioritaire.

## Vérifié

- Suite historique du banc dans son environnement Python dédié, 881 tests et 1 916 sous-tests réussis en 438,25 s. Deux avertissements de dépréciation PuLP.
- 30 tests ciblés réussis, dont les 14 nouveaux et le contrôle des 75 enveloppes et empreintes historiques. Le faux service a traité 12 calculs appariés à 60 s, avec réussite, relais et partiel.
- Trois mutations éliminées, sur les faux conflits de groupes disjoints, les minutes creuses et l’occupation des salles. Chaque test dédié échoue lorsqu’on applique son mutant.
- Huit tests du garde-fou réussis. Contrôle du contenu indexé réussi sur les fichiers livrés. Zéro calcul Docker ou service réel et zéro lecture de données terrain.

## Écarts et questions

1. La fusion de `origin/main` à blanc a signalé un conflit dans `docs/plan/modules/MOT-moteur.md`, hors périmètre CX-31. Le commit préalable reprend uniquement les scripts et crochets à l’identique depuis `main`. Le coordinateur peut résoudre le conflit lors de l’intégration en conservant les paragraphes E3–E5 et E6a.
2. Le coordinateur doit confirmer le nom des références hebdomadaires au moment de la recette. Le lanceur a été testé avec `reference-wNN.json` et avec la référence intégrée à `planted`.
3. Les commits ont été créés dans un dépôt isolé de la mission, avec livraison par bundle. La tête du dossier de travail partagé reste `2850620f` jusqu’à l’import.

## État laissé et commandes

MOT-14 / CX-31 est prêt pour la recette du coordinateur. Importer le bundle depuis le dossier de mission, dans un dépôt Planner qui contient `2850620f`.

```powershell
git bundle verify ..\boites\codex\sortie\cx-31.bundle
git fetch ..\boites\codex\sortie\cx-31.bundle refs/codex/cx-31:refs/codex/cx-31
```

Depuis la racine du banc à la révision livrée, le coordinateur utilise l’image CX-27 et un nouveau dossier de résultats.

```powershell
& ..\bench-venv\Scripts\python.exe -m bench.runner.cas_reel --instances ..\donnees-terrain\cas-reel-s1\semaines --sortie ..\donnees-terrain\cas-reel-s1\resultats-cx31 --image planner-solver:cx27
```

Le passage complet produit 108 lignes de calcul, 126 lignes de comparaison et une synthèse. Le coordinateur rédige le rapport interne à partir de ces fichiers. Le chef relit la version courte destinée à l’école et décide du lancement E6b. Si le chef publie la branche d’étude après relecture, les commandes sont les suivantes.

```powershell
git push origin refs/codex/cx-31:refs/heads/etude/mot-14-cas-reel
gh pr create --base etude/mot-14-e6 --head etude/mot-14-cas-reel --title 'MOT-14 : comparer les moteurs sur le cas réel' --fill
```

## Prompt de reprise

```text
Tu reprends MOT-14 / CX-31, branche etude/mot-14-cas-reel, depuis le bundle
refs/codex/cx-31. Lis AGENTS.md, le plan mot-14-cas-reel avec ses avenants,
la tâche bench/tasks/TASK-CX-31-cas-reel.md et cette fiche. Importe et relis
les commits. Côté coordinateur, confirme les références hebdomadaires et
lance la commande de mesure ci-dessus, en séquence, sur le poste du chef.
Contrôle les 108 passages et rédige le rapport local. Le chef relit le
rapport destiné à l’école et décide du lancement E6b. Les données terrain
restent hors du dépôt. Codex travaille sur les seules fixtures synthétiques.
```
