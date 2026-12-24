# CX-35 · relecture de l'outil de mesure de P1 (équipe 3, 24 déc.)

Rôle : rendre la relecture de fond de l'outil CX-35, livré par Codex (`ce54f745`, `1831127a`, `48001acc` ; fiche `a9e79ea0`). La relecture compare l'outil à la tâche [`TASK-CX-35-p1-portefeuille.md`](TASK-CX-35-p1-portefeuille.md) et à la consigne de l'équipe 3 du 24 déc. (4 h 37). Elle a été faite à la demande de « Coordination Cursor », qui rend le verdict.

## Verdict proposé : conforme, avec trois remarques

**Périmètre**
- Trois fichiers seulement : `bench/runner/p1.py`, `bench/runner/p1_rapport.py`, `bench/tests/test_p1.py`.
- Rien dans `solver/`, `e6_rapport.py` ni l'adaptateur. Pas de co-auteur.
- Chaque fichier a un commentaire de rôle et fait 300 lignes au plus.

**Grille**
- 4 scénarios (S3 et S5, facile et serré) × graines 201 à 203 × 5 variantes = 60 cas par bras.
- L'ordre des bras alterne selon l'indice dans la grille entière.

**Cloisonnement**
- Les graines 501 à 503 ne passent que par le jeu `verdict-p1`.
- Ce jeu exige `--accord-chef`, plus des passages de développement FAVORABLES sur la même image, la même révision et la même prédiction.
- `prediction.json` est obligatoire. Une prédiction fictive doit porter `recette=true`, et elle n'est acceptée qu'en recette.

**Hors recette**
- L'arbre doit être propre, et `BENCH_CPUSET` égal à l'affinité de `taskset`.
- Les deux parties partagent un fichier d'arrêt ; « NON FIABLE » ou une exécution invalide arrête l'autre partie.
- Les manifestes des parties doivent être identiques, et l'empreinte de l'instance identique entre les deux bras.

**Verdict, chaque critère rapporté à part**
- Médiane appariée de $(C_{après}+1)/(C_{avant}+1)$ ≤ 0,97.
- Wilcoxon bilatéral, p < 0,01.
- Chaque famille, scénario × tension comme dans la tâche, ≤ 1,02.
- Première solution, en médiane, au plus 1,10 fois celle du bras « avant ».
- Critères d'E6 repris par `evaluer` en non-infériorité. Le bras « après » occupe la case « noyau », le bras « avant » la case « timefold » : c'est le montage de CX-36. La complétude est vérifiée par variante.
- Mémoire < 640 Mio.

**Épreuve de charge**
- La regex `Calcul noyau <id> : <n> recherche(s)` correspond au journal de `MoteurNoyau.java` (l. 68), à l'identifiant HTTP près.
- Le repli exige `[1, 2]` ou `[2, 1]` sur les deux calculs de la paire.

## Remarques et suites

| N° | Remarque | Décision (Coordination Cursor, 24 déc.) |
|---|---|---|
| R1 | Pendant l'épreuve de charge, `pic_mio` et `oom` se lisent sur le conteneur entier, gardé pour les 10 paires. Le pic d'une paire est donc le pic depuis le début de l'épreuve, pas celui de la paire. Un dépassement ne peut pas passer inaperçu, mais il marque aussi toutes les paires suivantes. | À écrire tel quel dans le rapport de la mesure, comme une lecture prudente. Pas de changement de code. |
| R2 | L'épreuve de charge refusait `--recette`, et `taskset` manque sous Windows. Ce chemin n'était donc couvert que par des tests unitaires. | Retouche acceptée : `charge --recette` fait une paire à 5 s (`budget_charge`), sans rien changer au chemin de mesure (10 paires à 60 s). Un test unitaire est ajouté. Le lancement sur le serveur revient au chef. |
| R3 | La prédiction se tire du rapport de M0, et M0 n'est pas lancé. | Noté : la mesure de P1 attend M0. |

## Commande de la recette courte sur le serveur (chef)

Elle se lance après la construction de `planner-solver:p1`, depuis un dossier de travail détaché sur cette branche :

```bash
"$PY" -m bench.runner.p1 charge --recette --prediction <prediction de recette, recette=true> --sortie "$OUT/charge-recette"
```

Elle compte 2 calculs à 5 s dans un seul service à `SOLVER_RECHERCHES=2`. Elle vérifie la ligne « n recherche(s) », le pic et l'absence d'OOM. Elle ne rend aucun verdict.

## Tests (24 déc., 10 h 20, sous le verrou de tests)

- `pytest bench/tests -k "e6 or p1 or m0"`, avec un `--basetemp` à part, sur le poste : **45 réussis**, dont `test_p1.py` **29 sur 29** (les 28 de Codex et le nouveau test de la recette courte).
- Le nouveau test échoue sur le `p1.py` d'avant la retouche : `--recette` y était refusé pour l'épreuve de charge.
- Aucune mesure n'a été lancée, ni sur le poste ni sur le serveur.
