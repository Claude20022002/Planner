# TASK-CX-01 — Générateur d'instances

| | |
|---|---|
| Objectif | Produire des instances d'emploi du temps reproductibles, de difficulté réglée, dont la faisabilité ou l'infaisabilité est **connue par construction** |
| Agent | Codex |
| Branche, dossier | `etude/mot-14-generateur`, `..\travaux-planner\mot-14-generateur` (déjà créés depuis R0) |
| Contrat | [BENCHMARK_CONTRACT.md](../BENCHMARK_CONTRACT.md) v1.0, surtout § 2, § 3 et § 6 |
| Dépend de | R0 seulement. Le vérificateur (CX-02) vient après : ici, le contrôle de la solution plantée est un test interne simple |
| Fichiers permis | `bench/generator/**` (tests compris, `bench/generator/tests/`), `docs/sessions/<fiche>` |
| Fichiers interdits | tout le reste, surtout `bench/BENCHMARK_CONTRACT.md`, `bench/schemas/`, `solver/`, `backend/` |

## Ce qu'il faut construire

1. **Solution plantée d'abord** : tirer une grille, des salles, des enseignants, des groupes, puis placer des leçons une à une sans
   aucune violation dure (§ 3.2), jusqu'à la tension voulue. En déduire leçons, vœux et disponibilités (une indisponibilité ne touche
   jamais un créneau occupé par la solution plantée). Ajouter du bruit (vœux `EVITER` et `PREFERE`, salles de tailles variées) qui ne peut
   pas rendre la solution plantée infaisable. La solution plantée va dans `planted` ; elle n'est **jamais** recopiée dans `problem`, et
   l'ordre des leçons dans `problem` est mélangé par la graine.
2. **Grille** : 5 jours × 8 créneaux de 60 min (8 h à 12 h, 13 h à 17 h), rangs 1 à 8, régime `initiale`, `suivantId` nul aux rangs 4 et 8.
3. **Hiérarchie** : une promotion (100 étudiants) = 4 feuilles de 25. Un CM vise la promotion et occupe ses 4 feuilles, un TD vise 2 feuilles
   (un groupe de TD de 50), un TP vise 1 feuille. `groupes`, `groupesDirects` et `feuilles` sont cohérents avec le contrat.
   Au moins 15 % de CM, des leçons de 1 et de 2 créneaux, des salles `amphi`, `salle` et `labo` (le TP exige `labo`, le CM `amphi`).
   Les effectifs d'une leçon ne dépassent jamais la plus grande salle de son type.
4. **Échelle** (référence S4) : 50 enseignants, 30 salles, 1 000 étudiants, 20 matières. Les autres scénarios multiplient étudiants et
   matières par `enseignants / 50`, arrondis au supérieur, une promotion et une matière au moins.

   | Spec | Enseignants | Salles |
   |---|---|---|
   | S1 | 5 | 5 |
   | S2 | 15 | 10 |
   | S3 | 30 | 20 |
   | S4 | 50 | 30 |
   | S5 | 100 | 60 |
   | S6 | 200 | 120 |

   Trois niveaux de `rho` : `easy` 0,45 ; `medium` 0,65 ; `tight` 0,85, à ± 0,03 près. Si un niveau est structurellement hors d'atteinte
   pour un scénario, le dire dans le rapport avec la preuve ; ne pas changer les nombres en silence.
5. **Balayages** (E3) : une spec accepte un dictionnaire (`teachers, rooms, days, slots_per_day, students, subjects, rho, unavailability,
   wish_density, n_campus, n_declared, weights`) et la fonction `latin_hypercube(n, seed)` rend n specs (`scipy.stats.qmc`).
6. **Infaisables par construction** (`variant`), chacune avec une phrase de preuve dans `infeasibility_proof` :
   `pigeonhole` (une feuille doit suivre plus de créneaux que la semaine n'en offre), `teacher_blocked` (indisponibilités couvrant tous les
   créneaux recevables d'un enseignant qui a une leçon), `room_capacity` (leçons plus nombreuses que les créneaux de la seule salle
   recevable), `no_room` (aucune salle du type requis assez grande). Chacune aux tailles S1 et S3.
7. **Cas limites** (E5), par des fonctions nommées : listes vides, doublons d'identifiants, capacité nulle, poids à 0 et à 1 000, créneau
   inconnu dans une leçon épinglée, vœu d'un enseignant absent. `expected_feasibility` y vaut `unknown` si rien ne le prouve.
8. **Perturbations** (E7) : `perturb(instance, solution, kind, seed)`, `kind` dans `teacher_absent_day`, `room_closed`, `lesson_added`,
   `new_unavailability`, qui rend une nouvelle instance plus la liste des leçons touchées.
9. **Permutations** (E6, E8) : `permute(instance, seed)` (ordre des listes) et `relabel(instance, seed)` (identifiants), avec la
   correspondance pour ramener une solution.

## Acceptation (commandes exactes, depuis le dossier de travail)

```powershell
..\bench-venv\Scripts\python -m pytest bench/generator -q
..\bench-venv\Scripts\python -m bench.generator --spec S4-tight --seed 1 --out $env:TEMP\a.json
..\bench-venv\Scripts\python -m bench.generator --spec S4-tight --seed 1 --out $env:TEMP\b.json
Compare-Object (Get-FileHash $env:TEMP\a.json).Hash (Get-FileHash $env:TEMP\b.json).Hash
```

- Même graine : fichier identique octet pour octet (rien sur la date, la machine ou l'ordre d'un `set`), y compris entre deux processus
  (`PYTHONHASHSEED` différents). Un test le prouve.
- Toutes les instances valident `schemas/instance.v1.json` (`jsonschema`) et tiennent les bornes du § 2, S6-tight compris.
- `rho` mesuré recalculé depuis `problem`, pas seulement recopié de la spec ; un test compare les deux.
- Aucune violation dure de la solution plantée sur S1 à S4 × 3 tensions × 3 graines (contrôle interne ; l'agent principal rejouera avec CX-02).
- Génération de S6-tight en moins de 60 s.

## Rapport

Dans la boîte `sortie\` (format habituel) : commits, chiffres des tests, temps de génération par scénario, `rho` obtenus, écarts au brief, questions.
