# MOT-14 · P2 : compte rendu de la mesure de débit

| | |
|---|---|
| Module | [MOT](../../plan/modules/MOT-moteur.md) · MOT-14, piste P2 (index des séances par position) |
| Branche | `etude/mot-14-p2-mesure` (mesure lancée à `c1b0b8c9`) |
| Rédigé par | équipe 3 (Solveur), session Claude Code (Claude Opus 5.5), le 24 déc. 2026, vers 13 h 45 |
| Plan suivi | [`mot-14-index-positions.md`](mot-14-index-positions.md) et `bench/tasks/TASK-MOT-14-P2-index-positions.md` ; critère de la question 9 de l'étude, visé le 23 déc. |
| Décision | **P2 non retenue, branche gardée pour plus tard** (chef, 24 déc. vers 14 h 35). #609 reste en brouillon, sans fusion. |
| Verdict | **NON TENU.** Sur privé 800 moyen, la médiane appariée est de 0,9416, alors que le seuil est de 1,03 et le plancher de 0,98. |

## 1. Provenance

- Lancée sur le serveur de banc par le coordinateur (« Coordination Cursor »), sur autorisation du chef (confirmée par lui le 24 déc.), le 24 déc. de 13 h 21 à 13 h 29 UTC. La mesure a rendu le code 0 et le rapport le code 1 (critère non tenu).
- Révision `c1b0b8c9`, arbre propre. Bras « avant » : `71a07faf` (le départ de P2 sur `main`). Bras « après » : l'arbre, avec P2.
- 3 scénarios × 15 blocs × 2 bras = 90 exécutions de 3 000 000 coups, graine 201, départ planté. L'ordre des bras alterne à chaque bloc. Un seul cœur est réservé (`BENCH_CPUSET=2`, `taskset -c 2`, `nice -n 10`), `BENCH_HOST_ID=serveur-1`.
- Le supérieur privé est généré avec le profil préparé du banc, copié pour la mesure dans un dossier fermé, à supprimer par le chef à la fin de M0. Le dépôt n'en contient que l'empreinte (`39804d84…`), et seulement dans `environnement.json`, resté hors du dépôt.
- Les voisins au départ étaient les conteneurs habituels, actifs depuis 14 h, avec une charge de 0,17. Ce relevé est resté sur le serveur.
- Les sorties sont restées hors du dépôt (`travaux-planner\resultats-bench\p2\`), comme le veut la consigne de mesure. Leurs sha256 :

| Fichier | sha256 |
|---|---|
| `rapport.json` | `de9bb8263b50e7230e8d6f7c09bce50544b8df0417df08a2c79b15a220f3b401` |
| `blocs.jsonl` | `89e01083057e282e4ee29d8fc084f61672047ffad8719f962c41977d9879fc1d` |
| `environnement.json` | `c437479ff20957a00cec0df10c737eb19eb06b5545d6ddf243cf481c66a6f9fe` |
| `p2-debit.log` | `49c8d3a66f2a12224d3abe5726551ae8b2314359950c56ed763f54ad4bf521ac` |

## 2. Résultat

Médiane appariée des coups/s (après/avant) et intervalle bootstrap à 95 % (10 000 tirages) :

| Scénario | Médiane | IC 95 % | Critère |
|---|---|---|---|
| privé 300 serré | 1,0556 | [1,001 ; 1,121] | ≥ 0,98 : tenu |
| **privé 800 moyen (cible)** | **0,9416** | [0,898 ; 1,012] | ≥ 1,03 et ≥ 0,98 : **non tenu deux fois** |
| privé 2 000 serré | 1,1728 | [1,100 ; 1,259] | ≥ 0,98 : tenu |

- **Les empreintes sont identiques dans les 45 paires.** Chaque bloc fait le même travail avec P2 et sans P2. Les empreintes du 800 (`f9457965`) et du 300 (`9f9de109`) sont aussi celles de la confirmation de CX-17 du 3 déc. : P2 ne change pas le résultat.
- Avec le même nombre de coups et d'évaluations dans les deux bras, la médiane des éval./s est forcément égale à celle des coups/s. Le bootstrap seul donne un intervalle un peu différent.

**Le verdict est NON TENU. Aucun seuil n'est changé après la mesure.**

## 3. Lecture de la cause (analyse sans nouveau calcul)

### 3.1 Le code de P2 n'explique pas une perte de 6 %

- La seule charge ajoutée est d'une écriture de bit par pose et d'une par retrait (`Etat.poser`, `Etat.retirer`), à côté de `modifier`, qui met à jour toutes les règles.
- En échange, Kempe et la réaffectation lisent `d.mots` mots par position, soit 13 mots à 800 leçons, au lieu de parcourir les 800 leçons.
- Rien dans ce code ne coûte plus au 800 moyen qu'au 300 serré. Le 800 évalue pourtant 12,9 % des coups, contre 5,3 % pour le 300, et pose et retire donc plus.
- À ce rapport de travail, la charge ajoutée par pose reste de l'ordre d'une instruction sur plusieurs centaines.

**C'est une estimation : M0 dira la part de Kempe et de la réaffectation.**

### 3.2 Le serveur était plus lent et plus bruyant que le 3 déc.

Comparaison avec la confirmation de CX-17 (3 déc., même instance, même graine et même nombre de coups, même empreinte) :

| | 3 déc. (CX-17), médiane | 24 déc., bras avant, médiane | Écart | CV du temps, 3 déc. | CV du temps, 24 déc. |
|---|---|---|---|---|---|
| privé 300 serré | 1,72 s | 2,82 s | × 1,64 | 3 à 6 % | 7 à 10 % |
| privé 800 moyen | 2,79 s | 4,19 s | × 1,50 | 4 à 5 % | 7 % |

- Le même travail a pris 1,5 à 1,6 fois plus de temps. La dispersion entre blocs a presque doublé.
- **Le rapport d'un bloc varie de 0,87 à 1,17 sur le 800, et de 0,72 à 1,65 sur le 2 000.** Or le gain attendu au 800 était de +5 à 7 %, selon l'estimation de l'étude (§ 4.1). Avec 15 blocs, ce bruit couvre l'effet cherché.
- **L'ordre des bras pèse sur le 800 :**

  | Bras lancé en premier dans le bloc | Médiane des rapports |
  |---|---|
  | avant (8 blocs) | 1,003 |
  | après (7 blocs) | 0,911 |

  Corrigé de cet effet d'ordre, le rapport vaut environ 0,96. Sur le 2 000, l'effet va dans l'autre sens : 1,13 quand l'avant ouvre le bloc, 1,26 quand l'après l'ouvre. Ce n'est donc pas une gêne régulière, comme une mise en route, mais du bruit d'ordre.
- Un relevé fait à 13 h 37, pendant M0, ne montre ni vol de temps par l'hyperviseur (`st` à 0) ni baisse de fréquence (2,4 GHz). Mais il a été fait après la mesure : il n'explique pas la lenteur de 13 h 21 à 13 h 29.

### 3.3 Ce que l'on peut dire, et ce que l'on ne peut pas dire

- **Le 2 000 serré gagne nettement** : 1,17, avec un intervalle tout entier au-dessus de 1,09. Le sens est celui que prédisait l'étude : le gain croît avec le nombre de leçons.
- **Au 800, la mesure ne montre pas de gain.** L'intervalle [0,898 ; 1,012] contient 1 et exclut 1,03. La perte de 6 % n'est pas expliquée par le code (§ 3.1) et tombe dans un bruit deux fois plus fort qu'au 3 déc. (§ 3.2).
- Je ne peux pas dire si ce 0,94 est une vraie perte ou du bruit. Le trancher demanderait une autre mesure, ce qui relève du chef (§ 5).

## 4. La durée : 8 min au lieu de 15 à 30

C'est normal. La somme des temps de recherche des 90 exécutions vaut environ 15 × (2,82 + 2,66 + 4,19 + 4,35 + 6,31 + 5,49) s, soit 387 s (6,5 min). Le reste, environ 1,5 min, va au démarrage des JVM, à la compilation du bras « avant » et à l'export des trois instances. L'estimation de 15 à 30 min, écrite dans la consigne, était large. Aucune exécution n'a été écourtée : chaque bloc a terminé ses 3 000 000 coups, sinon l'outil s'arrête.

## 5. Proposition pour #609 (au chef)

**Tranché par le chef le 24 déc. : voie 1.** P2 n'est pas retenue, et la branche est gardée pour plus tard. Les deux voies proposées restent écrites ci-dessous, pour la trace.

Le critère, écrit avant la mesure, n'est pas tenu. Je propose de **ne pas fusionner #609 sur ce verdict, et de la laisser en brouillon**. Pour la suite, deux voies :

1. **Proposée : P2 non retenue pour l'instant.**
   - Le gain attendu à la taille actuelle des écoles était faible (+5 à 7 %) et n'a pas été montré. P2 ne change aucun planning.
   - La branche reste disponible pour le jour où une école dépasse 2 000 leçons. Le 2 000 serré gagne alors 17 %.
   - Rien n'entre en production.
2. **Ou bien : une seconde mesure, décidée avant d'être lancée.**
   - Même outil, même critère.
   - À lancer quand le serveur retrouve le débit du 3 déc. : on le vérifie par un bloc témoin du bras « avant » sur le 800, à moins de 3,1 s.
   - **Les deux mesures sont rapportées ensemble, et la règle de décision s'écrit avant** (par exemple : P2 n'est retenue que si la seconde tient le critère).
   - Ce n'est pas une mesure « rejouée jusqu'à passer » si la règle est fixée avant de lancer. Le choix revient au chef.

Dans les deux cas, M0, en cours, dira la part réelle de Kempe et de la réaffectation dans le temps du noyau, et donc le gain qu'on peut attendre de P2 au mieux.

## 6. Ce qui n'a pas été vu

- **Le contrôle d'empreintes du § 1 de la consigne** (147 exécutions, et l'option `--reel`) : je n'en ai pas vu la sortie. Les 45 paires identiques du débit n'en tiennent pas lieu.
- **Les voisins après la mesure** : aucun relevé n'est fait par l'outil. Le relevé de 13 h 37 a été pris pendant M0.
