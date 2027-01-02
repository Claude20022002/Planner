# CX-34 · M0, mesures préalables à l'optimisation du noyau (MOT-14)

| | |
|---|---|
| Plan | `docs/conception/moteur-planification/mot-14-optimisation-noyau.md`, § 9 (étape 2) et questions 2, 3, 7 et 16 : **visé par le chef le 23 déc.** |
| Fait par | session Claude Code (Codex occupé : le chef a confié M0 à cette session le 23 déc.) |
| Branche | `etude/mot-14-m0` = `etude/mot-14-cas-reel` (`f2f4f741`) + `etude/mot-14-e6c` (`8dd199cb`) + `origin/main` (`71a07faf`, noyau de production) |
| Nature | outil d'étude du banc, sans seuil, sans code du produit ; aucune mesure sur le poste |

## Ce que M0 mesure, et pourquoi

| Expérience | Question | Ce qui en dépend |
|---|---|---|
| `profil` | où va le temps du noyau sans calendrier (Kempe, réaffectation, filtre, pose, couplage, suivi du partiel) | gain de P2, P4 et P5 |
| `graines` | dispersion du coût entre cinq graines de recherche ; gain attendu du meilleur de 2 et de 3 | prédiction de P1, écrite avant sa mesure |
| `sondage` | le sondage toutes les 2 s (production) contre 0,2 s (banc) change-t-il le coût, le meilleur instant ou le processeur pris ? | P7 |
| `temps` | coût du **vérificateur** à 15, 30 et 60 s | confirme ou corrige l'approximation du § 2.3 de l'étude |

Rien n'est jugé : le rapport donne des quartiles, sans seuil.

## Ce qui est mesuré, exactement

- **Instances** : grille de développement d'E6, profil `core` (S3 et S5, facile et serré, graines 201 à 203, cinq variantes d'épinglage) : 60 instances. `sondage` et `temps` en prennent 20 : S3 et S5 serrés, graines 201 et 202, cinq variantes. `profil` : supérieur privé simulé (300 serré, 800 moyen, 2 000 serré), graine 201, sans départ. Il est généré avec le **profil préparé** du supérieur privé (`--profil-prive`), le même que pour CX-17. Ce profil reste hors du dépôt, et l'outil n'en garde que le SHA-256. En recette seulement, un profil supposé (les hypothèses du banc, sans donnée terrain) le remplace.
- **Graines scellées** : 301 à 303 et **501 à 503** (scellées le 23 déc., question 7) sont refusées par l'outil et par `e6.instance_de`.
- **Noyau** : celui de `main` (production), compilé depuis `solver/` par le banc. `graines` et `temps` le lancent en ligne de commande, un fil (`bench.kernel`). `graines` s'arrête après 20 s sans progrès, comme la production à 60 s. `temps` n'a pas d'arrêt sans progrès, et sa graine est fixe (1).
- **Service** (`sondage`) : image construite depuis cette branche (`planner-solver:m0`), `SOLVER_MOTEUR=noyau`, limites de production `vps` (1,5 CPU, 640 Mio, question 3), 60 s, ordre des cadences alterné.
- **Profil** : 20 000 000 coups, `--seed 201`, JFR `settings=profile`, pile de 64 cadres ; les durées de ces passages ne sont pas des débits.

| Expérience | Calculs | Durée de calcul |
|---|---:|---:|
| `profil` | 3 | ≈ 10 min |
| `sondage` | 40 | ≈ 47 min (un seul processus, cœurs 2 et 3) |
| `graines` | 300 | ≈ 5 h, soit ≈ 2 h 30 en deux parties |
| `temps` | 60 | ≈ 35 min, soit ≈ 18 min en deux parties |

Total ≈ 3 h 50 sur deux cœurs réservés, un calcul par cœur (règle du 20 déc.).

## Fichiers

`bench/runner/m0.py` (grilles, parties, passages), `bench/runner/m0_profil.py` (JFR), `bench/runner/m0_rapport.py` (rapport), `bench/tests/test_m0.py`. Retouches : `bench/runner/e6.py` (`GRAINES_VERDICT`, refusées) et `bench/adapters/planner_noyau/__init__.py` (paramètre `limites`, `"e6"` par défaut : E6 inchangée).

## Commandes

Recette sur un poste libre : budgets de 5 s, cas minimaux. C'est un **contrôle**, pas une mesure.

```powershell
& ..\bench-venv\Scripts\python.exe -m pytest bench/tests/test_m0.py bench/generator/tests/test_e6.py bench/generator/tests/test_e6c.py bench/adapters/tests/test_planner_noyau.py -q
& ..\bench-venv\Scripts\python.exe -m bench.runner.m0 --estimate
& ..\bench-venv\Scripts\python.exe -m bench.runner.m0 graines --recette --sortie results/m0-recette
& ..\bench-venv\Scripts\python.exe -m bench.runner.m0 temps --recette --sortie results/m0-recette
& ..\bench-venv\Scripts\python.exe -m bench.runner.m0 profil --recette --jfr jfr --sortie results/m0-recette
```

Sur le serveur, **lancées par le chef ou le coordinateur**, serveur libre, voisins inchangés pendant la mesure (sinon exécution invalide, comme dans E6). Branche à jour, arbre propre ; image construite depuis cette révision.

```bash
cd "$HOME/planner-bench/m0" && git rev-parse HEAD && git status --porcelain --untracked-files=no
docker build -t planner-solver:m0 solver/
PY="$HOME/planner-bench/venv/bin/python"; OUT="$HOME/planner-bench/etat/m0"
PROFIL_PRIVE="<chemin du profil préparé du supérieur privé sur le serveur, celui de CX-17>"
# 1. sondage, sur les deux cœurs (le quota de 1,5 CPU a besoin de deux cœurs)
BENCH_CPUSET=2,3 BENCH_HOST_ID=serveur-1 choom -n 1000 -- taskset -c 2,3 nice -n 10 "$PY" -m bench.runner.m0 sondage --image planner-solver:m0 --sortie "$OUT"
# 2. profil, sur un cœur
BENCH_HOST_ID=serveur-1 taskset -c 2 nice -n 10 "$PY" -m bench.runner.m0 profil --profil-prive "$PROFIL_PRIVE" --jfr "$(dirname "$(readlink -f "$(command -v java)")")/jfr" --sortie "$OUT"
# 3. graines puis temps, un processus par cœur
for i in 1 2; do c=$((i + 1)); ( BENCH_HOST_ID=serveur-1 taskset -c $c nice -n 10 "$PY" -m bench.runner.m0 graines --partie $i/2 --sortie "$OUT" \
  && BENCH_HOST_ID=serveur-1 taskset -c $c nice -n 10 "$PY" -m bench.runner.m0 temps --partie $i/2 --sortie "$OUT" ) & done; wait
"$PY" -m bench.runner.m0_rapport "$OUT"
```

Les résultats restent hors du dépôt (`travaux-planner\resultats-bench\m0\` une fois rapatriés). Seul `rapport.md`, sans donnée d'école, peut être cité dans le dépôt.

## Après M0

Le rapport sert à écrire, **avant** leur mesure, la prédiction de P1 (meilleur de 2) et le gain attendu de P2 (part de Kempe et de la réaffectation). Aucune piste n'est activée par M0.
