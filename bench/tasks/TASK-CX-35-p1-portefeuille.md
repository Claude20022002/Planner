# CX-35 · MOT-14 P1 : outil de mesure du portefeuille de graines

Numéro proposé par la session de P1 ; le coordinateur le confirme ou le change.

| | |
|---|---|
| Pour | Codex (§ 5 de l'étude : « tâche CX à écrire ») ; à défaut, une session Claude |
| Branche de mesure | `etude/mot-14-p1-mesure` : le banc de M0, plus `feat/mot-14-portefeuille` (Q16). Elle ne se fusionne pas dans `main`. |
| Plan | étude `mot-14-optimisation-noyau.md`, § 9.1 et 9.3, questions 3, 4, 5 et 8 (visées le 23 déc.) ; fiche courte `docs/conception/moteur-planification/mot-14-portefeuille.md` (branche de P1) |
| Fichiers à écrire | `bench/runner/p1.py` (grille, bras, passages, épreuve de charge), `bench/runner/p1_rapport.py` (verdict), `bench/tests/test_p1.py`. Retouche permise : aucune autre, sauf accord du coordinateur. |
| Déjà fait | `bench/adapters/planner_noyau.solve(…, recherches=k)` transmet `SOLVER_RECHERCHES` au service ; avec `limites="vps"`, le service a les limites de production. |

## Ce qui est mesuré

1. **Deux bras du même service.** La même image, construite depuis cette branche (`planner-solver:p1`), avec `SOLVER_MOTEUR=noyau` et les limites `vps` (1,5 CPU, 640 Mio, question 3), pour un budget de 60 s. La seule différence entre les bras :
   - **avant** : `recherches=1` ;
   - **après** : `recherches=2`.
2. **La grille de développement d'E6**, en `core`, avec les graines **201 à 203** et une répétition : S3 et S5, faciles et serrés, et les cinq variantes d'épinglage, soit 60 instances par bras. L'ordre des bras alterne d'une instance à l'autre, et chaque calcul a un cœur réservé (`taskset`), comme M0.
3. **Une prédiction écrite avant la mesure.** On lit `meilleur_de_2` dans `rapport.md` de M0, expérience `graines`. On l'écrit dans `prediction.json` (médiane, q75) **avant** le premier passage. L'outil refuse de mesurer sans ce fichier.
4. **Le verdict de la question 8**, chacun de ses critères rapporté séparément :
   - la médiane appariée de $(C_{après}+1)/(C_{avant}+1)$ est ≤ 0,97 ;
   - le test de Wilcoxon apparié donne p < 0,01 ;
   - aucune famille (scénario × tension) ne dépasse 1,02 ;
   - les sept critères d'E6 tiennent en non-infériorité contre le bras « avant » : complétude, planning utilisable, fautes nouvelles, relais, mémoire, PAR10, et niveau moyen avec le ratio $(C+1)/(C'+1)$ ;
   - la première solution faisable est, en médiane, au plus 10 % plus lente.

   Une faute nouvelle, ou un résultat invalide annoncé faisable, arrête la campagne : la piste est refusée.
5. **L'épreuve de charge** (§ 9.3, point 4) : un seul service à `recherches=2`, limites `vps`, et **deux calculs lancés en même temps** sur S5 serré (graines 201 et 202), 10 fois. Pour chaque paire :
   - aucun OOM ni relais ;
   - un pic mémoire sous 640 Mio ;
   - les deux plannings utilisables.

   Le journal du service écrit « Calcul noyau <id> : <n> recherche(s) » au départ de chaque calcul : vérifier, dans `service.logs()`, que l'un des deux calculs de chaque paire dit 1.
6. **La confirmation** sur les graines **501 à 503**, scellées, avec les mêmes critères. Elle ne se lance qu'après un verdict favorable en développement et l'accord du chef. L'outil doit savoir la faire, mais `e6.instance_de` refuse aujourd'hui ces graines : prévoir un jeu « verdict-p1 » explicite, au lieu de lever le refus.

## Adapter `e6_rapport`

Il compare aujourd'hui `noyau` contre `timefold`. Pour P1, il faut le même calcul des critères avec deux bras du noyau.
- Clé d'appariement : scénario, graine, profil, variante et répétition, comme aujourd'hui.
- Bras : `recherches`, à la place du moteur.
- Les fonctions `stats`, `evaluer` et `par10` se reprennent telles quelles, si leurs signatures le permettent.
- Sinon, écrire `p1_rapport.py` qui les importe, **sans modifier `e6_rapport.py`**, pour que le verdict d'E6 reste rejouable.

## Recette locale (contrôle, pas mesure)

Budgets de 5 s et deux instances, avec `--recette`. Arbre propre exigé hors recette. Tests : la grille, l'alternance, le refus sans prédiction, le refus des graines 501 à 503 hors du jeu de verdict, et le rapport sur des passages fictifs (dont le Wilcoxon sur un cas connu).

## Serveur : lancé par le chef ou le coordinateur seulement

Serveur libre ; il faut environ 2 h 10 pour 120 calculs de 60 s, plus l'épreuve de charge. Les résultats restent hors du dépôt (`travaux-planner\resultats-bench\p1\`).

## Activation

Le verdict est rendu au chef. Passer `SOLVER_RECHERCHES=2` en production est sa décision (§ 9.3, point 5).
