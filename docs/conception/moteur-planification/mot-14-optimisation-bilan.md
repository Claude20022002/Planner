# MOT-14 · Optimisation du noyau : bilan et clôture des pistes P1 à P3

Rôle : clore les trois premières pistes de l'étude [mot-14-optimisation-noyau.md](mot-14-optimisation-noyau.md) (§ 4 et § 9). Ce document rassemble leurs verdicts, les décisions du chef et ce qui reste de chaque piste. Il ne contient ni nouvelle mesure ni nouveau seuil.

| | |
|---|---|
| Module | [MOT](../../plan/modules/MOT-moteur.md) · MOT-14, chantier MOT, équipe 3 « Solveur » |
| Branche | `doc/mot-14-bilan-optimisation` (depuis `etude/mot-14-optimisation-noyau`, `a812ecb4`) |
| Rédigé par | session Claude Code (Claude Opus 5.5), le 24 déc. 2026 |
| Décision | **Clore l'optimisation, garder les branches en brouillon** (chef, 24 déc., en réponse aux questions de cette session) |

## 1. Résultat en une phrase

Aucune des trois pistes ne tient le critère qu'on avait écrit avant de la mesurer. Le noyau reste en production tel qu'il est : `SOLVER_RECHERCHES=1`, `SOLVER_LNS` absent de `main`, pas d'index par position.

## 2. Les trois verdicts

| Piste | Critère écrit avant la mesure | Mesure | Verdict | Décision du chef | Compte rendu |
|---|---|---|---|---|---|
| **P2** Index des séances par position | coups/s, médiane appariée ≥ 1,03 sur privé 800, aucun scénario sous 0,98 | privé 800 moyen **0,9416** ; empreintes identiques dans les 45 paires ; privé 2 000 serré 1,1728 | NON TENU | 24 déc., vers 14 h 35 : non retenue, branche gardée | `mot-14-p2-mesure.md` sur `etude/mot-14-p2-mesure` |
| **P3** LNS par fenêtres F2 et F4 | médiane appariée ≤ 0,95, Wilcoxon p < 0,01, familles ≤ 1,02, aucune perte de faisabilité | médiane **0,977** ; ablations F2 0,991, F4 0,985, F2 + F4 0,987 | NON FAVORABLE | 24 déc. : non retenue | `mot-14-p3-mesure.md` sur `etude/mot-14-p3-mesure` |
| **P1** Portefeuille de graines | médiane appariée ≤ 0,97, Wilcoxon p < 0,01, familles ≤ 1,02, première solution ≤ 1,10 × | médiane **1,000** ; première solution **1,23 ×** ; charge tenue (pic cumulé 279,9 Mio) | NON FAVORABLE | 24 déc., vers 21 h 25 : non retenue | `mot-14-p1-mesure.md` sur `etude/mot-14-p1-mesure` |

Aucune des trois n'a été confirmée sur les graines 501 à 503 : les outils de verdict refusent une confirmation après un développement défavorable. Aucun seuil n'a été changé après une mesure.

## 3. Ce que les mesures apprennent

1. **Le gain estimé ne s'est pas retrouvé.** L'étude estimait chaque gain à partir de mesures déjà faites (§ 2.3 et § 4.1). Sur le serveur, au même quota de processeur, aucun n'a atteint son seuil. Les estimations sans mesure dédiée surestimaient le gain.
2. **Sur 1,5 CPU, le processeur limite plus que le manque de diversité.** Deux recherches en parallèle (P1) se partagent le même quota. Chacune cherche moins longtemps, et la meilleure des deux ne rattrape pas ce temps perdu : 28 paires perdues pour 11 gagnées, surtout dans les familles serrées. M0 l'avait prévu (meilleur de deux à budget plein : médiane 0,985).
3. **La LNS apporte un gain réel mais faible.** P3 améliore le coût d'environ 2 % (médiane 0,977, Wilcoxon p 0,0008), loin des 5 % visés. F4 porte presque tout le gain.
4. **P2 ne paie qu'à grande taille.** Le planning est le même avec ou sans P2 (empreintes identiques). Le débit baisse sur 800 leçons et gagne 17 % sur 2 000 leçons serré. Le serveur était environ 1,5 fois plus lent que lors de la mesure du 3 déc.

## 4. Ce qui reste, et où

| Élément | État | Usage futur |
|---|---|---|
| #609 `refactor/mot-14-index-positions` (P2) | brouillon, non fusionnée | à reprendre quand une école dépasse environ 2 000 leçons |
| #618 `feat/mot-14-portefeuille` (P1) | brouillon, non fusionnée | aucun usage prévu ; l'épreuve de charge montre seulement que le mode est sûr pour la mémoire |
| #622 `feat/mot-14-lns-fenetres` (P3, construite sur P1) | brouillon, non fusionnée | à reprendre si le budget de calcul ou le quota de processeur augmente |
| Bancs CX-34 (M0), CX-35 (P1), CX-36 (P3) et `confirmer_cx17.py` (P2) | sur leurs branches `etude/` | rejouables tels quels |
| Sorties du serveur | `travaux-planner\resultats-bench\` (hors dépôt) et `~/planner-bench/etat/` | trace |

Les pistes 4 à 11 du § 4.1 de l'étude (P4 à P10, P14, P5, P6, P9) ne sont pas commencées. Aucune n'est ouverte par cette clôture : en ouvrir une reste un choix du chef.

## 5. Pour le prochain banc

- **Wilcoxon unilatéral.** Le critère de `p1_rapport` (comme celui de `p3_rapport`) est bilatéral : il a marqué « tenu » un écart significatif dans le mauvais sens (P1, p 0,0091). Le prochain banc doit tester seulement l'amélioration, et l'écrire dans sa tâche avant la mesure. Les verdicts de P1 et de P3 restent rejouables tels quels.
- **Mesurer avant d'estimer.** Une piste dont le gain repose sur une estimation passe d'abord par une petite mesure ciblée, comme M0 l'a fait pour P1, avant d'être codée.
