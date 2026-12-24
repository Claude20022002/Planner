# MOT-14 P3 : compte rendu de la grille de développement et des ablations

Rôle : rendre compte de la mesure de P3 (LNS par fenêtres F2 et F4) faite sur le serveur de banc les 23 et 24 décembre 2026, selon le § 9.4 de l'étude `mot-14-optimisation-noyau.md` et la tâche `bench/tasks/TASK-CX-36-p3-lns-fenetres.md`. Les deux synthèses sont commitées à côté de `calibrage.json` : `verdict-dev.json` et `ablations.json`, identiques à celles du serveur (SHA-256 vérifiés). Aucune donnée d'école réelle n'a été utilisée. Les instances sont la grille synthétique d'E6, le supérieur privé simulé avec le profil supposé et les instances publiques impaires d'ITC-2007.

## 1. Provenance

| | |
|---|---|
| Révision | `c559a4d9` (banc avec P3, `Lns.COUPS_MIN_FENETRE = 5 000`), arbre propre |
| Image | `planner-solver:p3`, construite depuis cette révision le 24 déc. à 0 h 15 |
| Réglage | 16 leçons au départ, 5 000 coups au moins par fenêtre (calibrage `3ad84f5a`) |
| Hôte | `serveur-1`, cœurs 2 et 3 réservés, un calcul par cœur, `nice -n 10` |
| Développement | 24 déc., de 0 h 18 à 1 h 50 : 160 passages (80 sans LNS, 80 avec), en deux parties |
| Ablations | 24 déc., de 1 h 50 à 4 h 31 : 320 passages (sans LNS, F2 seul, F4 seul, F2 et F4) |
| Graines | 201 à 203 (développement et ablations) ; 501 à 503 non touchées |
| Rapport | `bench.runner.p3_rapport`, seuils inchangés depuis le 23 déc. |

## 2. Verdict de développement : **NON FAVORABLE**

| Critère | Seuil | Mesure | Tenu |
|---|---|---|---|
| Médiane appariée de $(C'+1)/(C+1)$ | ≤ 0,95 | **0,977** | **non** |
| Wilcoxon bilatéral | p < 0,01 | 0,0008 | oui |
| Aucune famille au-dessus de 1,02 | ≤ 1,02 | synthétiques 0,976 ; ITC-2007 0,978 ; supérieur privé 0,993 | oui |
| Aucune perte de faisabilité | aucune | aucune | oui |
| Fautes nouvelles, relais | aucune | aucune | oui |
| Mémoire | < 640 Mio | pic de 216,3 Mio (211,8 sans LNS) | oui |
| Temps, complétude, niveau moyen et coût, planning utilisable | critères d'E6 | tenus | oui |

- 79 passages résolus et 1 partiel dans chaque bras, soit le même taux.
- Le partiel est comp01 (ITC-2007, graine 201), dans les deux bras. Il sort donc de l'appariement : 79 paires.
- Les fautes héritées (h01, h07, h10 : 12 chacune) sont les mêmes dans les deux bras.
- Les temps sont semblables : PAR10 médian 60,19 s avec LNS et 60,22 s sans, premier planning en 0,90 s et 0,95 s.

**Lecture.** P3 améliore le coût de façon régulière et significative (p = 0,0008), sans perte de faisabilité, sans faute et sans dépense de mémoire notable. Mais le gain médian est de 2,3 %, loin des 5 % exigés. Le supérieur privé, la famille qui compte pour le produit, gagne le moins : 0,7 %. Le calibrage l'annonçait déjà (médiane 0,983).

## 3. Ablations

| Bras | Médiane appariée contre le noyau sans LNS | Paires |
|---|---|---|
| F2 seul | 0,991 | 79 |
| F4 seul | 0,985 | 79 |
| F2 et F4 | 0,987 | 79 |

- 316 passages résolus, 4 inconnus. Les 4 inconnus sont comp01, graine 201, un par bras : l'instance n'est résolue dans aucun bras.
- **Lecture** : F4 (classe de salles × demi-journée) porte l'essentiel du gain, et les deux fenêtres ensemble ne font pas mieux que F4 seul. Les écarts restent de l'ordre du bruit du calibrage (0,0014 entre réglages). Les ablations n'ont pas de seuil : elles ne donnent pas de verdict.

## 4. Conséquences

- **Pas de confirmation** sur les graines 501 à 503. `verdict-p3` l'exige après un développement favorable sur la même image et le même réglage, et il refuserait de la lancer.
- **Aucun seuil n'est changé** après cette mesure : c'est la règle du protocole.
- **`SOLVER_LNS` reste à `non`**. Le code de P3 (#622) ne change rien en production tant que le réglage est à `non`.
- **Ce qui revient au chef** : le sort de #622 et de la piste P3. Les questions sont dans la fiche de session de l'équipe 3 du 24 déc.
