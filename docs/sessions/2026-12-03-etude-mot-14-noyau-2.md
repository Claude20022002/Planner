# Session du 3 décembre 2026 · MOT-14 · CX-10 A

| | |
|---|---|
| Fait par | Codex |
| Dossier de travail | `..\travaux-planner\mot-14-noyau` |
| Branche | `etude/mot-14-noyau` |
| Dernier commit de code | `185a37f5` |

## Plan et réalisation

[TASK-CX-10](../../bench/tasks/TASK-CX-10-kernel-declared.md), partie A. Le noyau maintient les quatre familles déclarées aux trois niveaux et compare le dur, le moyen et C dans cet ordre. La construction compte les contraintes dures déclarées, traite les obligations de simultanéité pendant le placement partiel et inclut les leçons des paquets concernés dans les expulsions IFS. Le vérificateur valide le témoin complet. L’adaptateur expose `stop_first=True` et rapporte le nombre minimal de leçons restant à placer quand la construction se termine sans témoin.

## Vérifié

- 26 parcours S1/S2 à deux campus avec `--check 1` et 20 000 coups chacun, soit 520 000 coups. Huit parcours croisent S1/S2, 10/40 contraintes et les profils `core`/`full`.
- 300 affectations aléatoires avec contraintes déclarées, 35 compteurs bruts exercés et vérifiés, ainsi que le coût souple pondéré des règles déclarées.
- Les cinq mutants du delta ont déclenché le recalcul indépendant. `test_delta_declare_a_chaque_coup[full-10-S1]` détecte le signe de la liaison de salle droite au coup 31. `test_300_affectations` détecte la suppression comptée comme ajout pour les plages et les heures au coup 1, la fenêtre de répartition réduite d’un jour et l’omission d’un côté de la simultanéité au coup 0.
- La recette d’adaptation vérifie l’arrêt au premier témoin, la construction d’une simultanéité dure avec une leçon épinglée, le relevé d’une leçon restante sur le cas contradictoire et la priorité d’une unité de moyen sur un million d’unités souples.

## État laissé

La partie A est prête pour la recette du coordinateur. Les métadonnées Git du dépôt partagé sont en lecture seule dans le bac à sable. Le commit et le bundle d’étape ont été créés dans un dépôt local isolé à partir de la base d’intégration `68ba7265`. Le nombre restant concerne le meilleur placement partiel de la construction. La recherche heuristique retourne un statut inconnu lorsqu’elle termine sans témoin.

## Intégration et reprise

Depuis le dossier d’intégration, importer le bundle et relancer la recette avant d’intégrer le lot.

```powershell
git fetch "..\boites\codex\sortie\2026-12-03-mot-14-cx10-a.bundle" refs/heads/etude/mot-14-noyau
..\bench-venv\Scripts\python.exe -Bm pytest bench/kernel -q
```

Après intégration et recette, le chef peut publier la branche d’étude.

```powershell
git push -u origin etude/mot-14-banc-solveur
gh pr create --base main --head etude/mot-14-banc-solveur --title "MOT-14 : audit et banc du solveur" --fill
```

> Reprends MOT-14/CX-10 dans `..\travaux-planner\mot-14-noyau`. Lis AGENTS.md, le contrat du banc, TASK-CX-10 et cette fiche. Après la partie A, mesure la partie B par ablation, graines 101 et 102, 60 secondes et un fil sur les quatre cellules prescrites. Garde les variantes qui gagnent sans dégradation observée. Une seule mesure lourde à la fois. Transmets les commits par bundle.
