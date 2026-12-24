# MOT-14 P1 : compte rendu de la grille de développement et de l'épreuve de charge

Rôle : rendre compte de la mesure de P1 (portefeuille de graines, `SOLVER_RECHERCHES=2`) faite sur le serveur de banc le 24 décembre 2026. La mesure suit le § 9.3 de l'étude `mot-14-optimisation-noyau.md` et la tâche `bench/tasks/TASK-CX-35-p1-portefeuille.md`.

La synthèse du développement est commitée à côté de `prediction.json`, sous le nom `rapport-developpement.json`. Elle est identique à celle du serveur (SHA-256 `2b657271…`). Le détail de la charge (`charge/charge.json`, SHA-256 `3adb69b1…`) et les passages restent hors du dépôt. Aucune donnée d'école réelle n'a été utilisée : les instances viennent de la grille synthétique d'E6, avec le profil de règles `core`.

## 1. Provenance

| | |
|---|---|
| Révision | `89aa5608` (banc de M0, plus `feat/mot-14-portefeuille`, plus la prédiction), arbre propre |
| Image | `planner-solver:p1` (`sha256:a42423e9…`), construite depuis cette révision le 24 déc. à 18 h 50 UTC |
| Prédiction | `prediction.json`, commitée seule avant toute mesure : médiane 0,9852, q75 0,9904 (`meilleur_de_2` de M0) |
| Bras | même service, limites `vps` (1,5 CPU, 640 Mio), budget de 60 s ; « avant » `recherches=1`, « après » `recherches=2` |
| Hôte | `serveur-1`, cœurs 2 et 3 réservés, un calcul par cœur, `nice -n 10` |
| Recette courte de la charge | 24 déc., 18 h 50 UTC : une paire à 5 s, cinq critères tenus, pic d'environ 202 Mio |
| Développement | 24 déc., de 18 h 53 à 20 h 05 UTC : 120 passages (60 par bras) en deux parties, codes 0 |
| Charge | 24 déc., de 20 h 06 à 20 h 15 UTC : 10 paires de deux calculs simultanés sur S5 serré (graines 201 et 202), code 0 |
| Graines | 201 à 203 ; 501 à 503 non touchées |
| Rapport | `bench.runner.p1_rapport`, seuils inchangés depuis la tâche CX-35 |

## 2. Verdict de développement : **NON FAVORABLE**

| Critère | Seuil | Mesure | Tenu |
|---|---|---|---|
| Médiane appariée de $(C_{après}+1)/(C_{avant}+1)$ | ≤ 0,97 | **1,000** | **non** |
| Wilcoxon apparié, bilatéral | p < 0,01 | 0,0091 (voir la lecture) | oui, au sens de l'outil |
| Aucune famille au-dessus de 1,02 | ≤ 1,02 | S3 facile 1,000 ; S3 serré 1,005 ; S5 facile 1,000 ; S5 serré 1,009 | oui |
| Première solution, en médiane | ≤ 1,10 × « avant » | **1,244 s contre 1,015 s, soit 1,23 ×** | **non** |
| Complétude, par variante | critère d'E6 | les cinq variantes tenues | oui |
| Fautes nouvelles, relais, OOM | aucune | aucune | oui |
| Mémoire | < 640 Mio | pic de 216,8 Mio (205,9 avant) | oui |
| Temps, PAR10, planning utilisable, niveau moyen et coût | critères d'E6 | tenus | oui |

- 60 paires, toutes résolues dans les deux bras. Les fautes héritées (h01, h07, h10 : 12 chacune) sont les mêmes dans les deux bras.
- PAR10 médian : 60,29 s après, 60,13 s avant.

**Lecture.** Le Wilcoxon est significatif, **mais dans le mauvais sens**. Sur les 60 paires, le bras « après » coûte plus cher dans 28, moins cher dans 11, et autant dans 21. La somme des écarts vaut +260. Le critère étant bilatéral, l'outil le marque « tenu » ; il dit en fait que deux recherches font un peu moins bien qu'une. Les familles serrées sont celles qui perdent : 9 paires perdues pour 2 gagnées en S3 serré, 10 pour 1 en S5 serré. Deux recherches se partagent 1,5 CPU : chacune dispose de moins de temps de calcul que la recherche unique, et la meilleure des deux ne rattrape pas ce temps perdu. La première solution arrive aussi plus tard, pour la même raison.

**Prédiction.** M0 prévoyait que même le meilleur de deux graines à budget plein (médiane 0,985) ne tiendrait pas 0,97. La mesure confirme la prédiction, et fait moins bien qu'elle : sous le partage du CPU, le portefeuille ne retrouve pas le gain du tirage après coup.

## 3. Épreuve de charge : **tenue**

| Critère, pour chacune des 10 paires | Mesure | Tenu |
|---|---|---|
| Aucun OOM | aucun | 10 / 10 |
| Aucun relais | aucun | 10 / 10 |
| Pic sous 640 Mio | de 240,4 à 279,9 Mio | 10 / 10 |
| Deux plannings utilisables | 20 calculs résolus | 10 / 10 |
| Repli : l'un des deux calculs annonce 1 recherche | oui | 10 / 10 |

**Remarque R1 (lecture prudente).** Le pic et l'OOM se lisent sur le conteneur entier, qui reste le même pour les 10 paires. Le pic d'une paire est donc le pic depuis le début de l'épreuve : il monte de 240,4 à 279,9 Mio au fil des paires, sans qu'on puisse attribuer ces chiffres à chaque paire. La marge reste large : moins de 44 % de la limite de 640 Mio.

## 4. Conséquences

- **Pas de confirmation** sur les graines 501 à 503. `verdict-p1` exige un développement FAVORABLE sur la même image, la même révision et la même prédiction ; il refuserait de la lancer.
- **Aucun seuil n'est changé** après cette mesure : c'est la règle du protocole.
- **`SOLVER_RECHERCHES` reste à 1** en production. Ce qui revient au chef : le sort de la piste P1 et de sa branche `feat/mot-14-portefeuille`. L'épreuve de charge montre seulement que le mode à deux recherches est sûr côté mémoire. Elle ne montre aucun gain.
