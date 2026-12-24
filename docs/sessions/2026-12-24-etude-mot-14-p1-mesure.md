# Session du 2026-12-24 · MOT-14 P1 (CX-35) · `etude/mot-14-p1-mesure`

Rôle : fiche de la nuit du 24 décembre pour l'outil de mesure du portefeuille de graines (P1). Codex a écrit le code, et le coordinateur de nuit l'a commité, Codex n'ayant pas git.

| | |
|---|---|
| Fait par | Codex (outil CX-35) ; commits et fiche par le coordinateur de nuit (Claude, Opus 5.5) |
| Chantier | MOT |
| Dossier de travail | `..\travaux-planner\mot-14-p1-mesure` |
| Dernier commit | `48001acc` (code) ; cette fiche vient au-dessus |

## Objectif de la session

Écrire l'outil qui mesure P1, c'est-à-dire `recherches=1` contre `recherches=2` sur le même service `planner-solver:p1`, ainsi que son épreuve de charge. La mesure elle-même n'est pas lancée cette nuit.

## Plan

La tâche `bench/tasks/TASK-CX-35-p1-portefeuille.md` fait foi. Elle suit la fiche `docs/conception/moteur-planification/mot-14-portefeuille.md`, dont les six précisions ont été visées par le coordinateur à 1 h 29 (`e21e46ba`, sur `feat/mot-14-portefeuille`). La consigne est celle de l'équipe 3 (4 h 37), transmise à Codex à 4 h 58. L'outil prend pour modèle CX-36 (P3).

## Fait

- `ce54f745` : `bench/runner/p1.py` (270 lignes), qui lance les campagnes et l'épreuve de charge.
- `1831127a` : `bench/runner/p1_rapport.py` (163 lignes), qui calcule le verdict apparié, critère par critère.
- `48001acc` : `bench/tests/test_p1.py` (259 lignes).

## Vérifié

- Le coordinateur a vérifié que les empreintes SHA-256 des trois fichiers sont celles du rapport de Codex.
- Codex a lancé `pytest` sur `bench/tests` et les tests E6 : 112 réussis, dont 28 de CX-35. Le coordinateur a relancé `test_p1.py` seul : 28 sur 28.
- La grille de développement compte 4 scénarios (S3 et S5, facile et serré), 3 graines (201 à 203) et 5 variantes, soit 60 cas par bras. Les graines 501 à 503 ne sont acceptées que dans `verdict-p1`, et seulement avec `--accord-chef` et les passages du développement. Sans `prediction.json`, l'outil refuse de mesurer. Une prédiction fictive doit porter `recette=true`.
- Codex a fait une recette locale à 5 s, sur S1 facile, graines 201 et 202, avec une image locale `planner-solver:p1-recette` : 4 plannings faisables sur 4, aucun manque de mémoire, un pic de 154 Mio. Comme une recette doit le faire, le rapport la marque « recette » et rend NON FAVORABLE. Ses traces sont hors du dépôt, dans `travaux-planner/resultats-bench/cx35-recette-20261224-050128/`.
- `verifier-neutre` et `verifier-sensible` ne signalent rien.
- **Pas encore fait** : la relecture de fond par l'équipe 3, qui a clos sa session à 4 h 41, avant la livraison.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Où écrire la fiche de session ? | Ici, par le coordinateur | réglée |
| 2 | Quand faire la mesure sur le serveur ? | Après M0 et la relecture de l'équipe 3 : le développement en deux parties, puis la charge, puis la confirmation, avec l'accord du chef | au chef |

## État laissé

Le code et les tests sont commités, l'arbre est propre. La branche ne se fusionne jamais dans `main`. Le dossier `bench/_modele_cx36/`, copié pour Codex, est retiré.

## Reste à faire, dans l'ordre

1. La relecture de fond de l'équipe 3.
2. Le chef lance M0, puis il écrit `prediction.json` à partir de la ligne `meilleur_de_2` du rapport de M0. Les commandes sont dans le rapport de Codex, `boites/codex/sortie/2026-12-24-0510-cx-35-p1-rapport.md`.
3. Le développement en deux parties, l'épreuve de charge, puis, si le développement est favorable et avec l'accord du chef, la confirmation sur les graines 501 à 503.
4. Le chef décide de `SOLVER_RECHERCHES`.

## Commandes pour le chef de projet

La branche est poussée par le coordinateur de nuit. Il n'y a rien à fusionner.

## Prompt de reprise

```text
Tu reprends CX-35 / MOT-14 P1 dans travaux-planner/mot-14-p1-mesure, branche etude/mot-14-p1-mesure.
Lis AGENTS.md, bench/tasks/TASK-CX-35-p1-portefeuille.md, la fiche MOT-14 P1 (feat/mot-14-portefeuille, e21e46ba)
et docs/sessions/2026-12-24-etude-mot-14-p1-mesure.md. Le code de Codex est commité (ce54f745, 1831127a, 48001acc).
Fais d'abord relire l'outil par l'équipe du solveur, contre la tâche et contre CX-36.
Après M0, établis prediction.json depuis meilleur_de_2, puis donne au chef les commandes du serveur.
Le chef donne l'accord de confirmation et décide de l'activation.
```
