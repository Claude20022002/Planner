# Session du 2026-12-24 (soir) · MOT-14 P1, prédiction tirée de M0 · `etude/mot-14-p1-mesure`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), équipe 3 « Solveur », sous « Coordination Cursor » |
| Chantier | MOT |
| Dossier de travail | `..\travaux-planner\mot-14-p1-mesure` |
| Départ | `825552b4` (relecture de CX-35, fiche -2) |
| Derniers commits | `89aa5608` (prédiction, seule), puis cette fiche |

## Objectif

Après la fin de M0, écrire `prediction.json` pour P1 et le commiter seul, avant toute mesure. Préparer les commandes du banc pour le chef.

## Fait

- Signal de fin de M0 reçu de « Coordination Cursor » : fin le 24 déc. à 16 h 43 UTC, tous les codes à 0.
- `~/planner-bench/etat/m0/rapport.md` lu en lecture seule sur le serveur. Son SHA-256 (`0b0f3b83…`) est identique à celui de la copie du poste (`travaux-planner\resultats-bench\m0\rapport.md`).
- Ligne `meilleur_de_2` de l'expérience `graines` (60 instances, 300 passages, aucun non résolu) : q25 0,9816, **médiane 0,9852**, **q75 0,9904**.
- **`89aa5608`** : `prediction.json` à la racine de la branche, comme `calibrage.json` pour P3. Contenu : `{"mediane": 0.9852, "q75": 0.9904, "recette": false}`. Il est produit par le script de la commande de CX-35 et validé par `p1.lire_prediction`. Commité seul.
- Commandes du banc préparées (ci-dessous). Aucune mesure n'a été lancée, ni sur le poste ni sur le serveur.

## Vérifié

- `verifier-sensible` au commit : rien signalé. `node scripts/verifier-neutre.mjs` : code 0.
- Le banc de P1 tire ses instances du générateur d'E6 (`e6.instance_de`, profil de règles `core`). Il ne lit pas le profil préparé du supérieur privé : **pas de copie du profil sur le serveur pour P1**.
- Serveur au moment de la lecture : aucun banc ne tourne, pas de dossier `etat/p1`, 54 Go libres.

## Lecture de la prédiction (pour le verdict, sans rien changer aux seuils)

Le meilleur de deux graines, tiré après coup, donne en médiane 0,985. Le seuil de la question 8 est 0,97. Deux recherches en parallèle sur 1,5 CPU ne font pas mieux qu'un tirage après coup de deux graines à budget plein. M0 prédit donc que **la médiane de P1 ne tiendra pas 0,97**. La mesure dira si la prédiction se vérifie ; les seuils ne bougent pas.

## Commandes pour le chef de projet

Sur le poste :

```powershell
git -C "..\travaux-planner\mot-14-p1-mesure" push origin etude/mot-14-p1-mesure
```

Sur le serveur (`ssh -o BatchMode=yes` depuis PowerShell), après l'accord du chef. Préparation et recette courte de la charge (2 calculs à 5 s, aucun verdict) :

```bash
cd ~/planner-bench/depot && git fetch origin etude/mot-14-p1-mesure \
  && git worktree add --detach ~/planner-bench/mesure-p1 89aa560809200563c047ccebc6a13b72605422fc
cd ~/planner-bench/mesure-p1 && git rev-parse HEAD && git status --porcelain
docker build -t planner-solver:p1 solver/
PY=~/planner-bench/venv/bin/python; OUT=~/planner-bench/etat/p1; mkdir "$OUT"
printf '{"mediane": 0.5, "q75": 0.6, "recette": true}\n' > "$OUT/prediction-recette.json"
BENCH_HOST_ID=serveur-1 taskset -c 2,3 nice -n 10 "$PY" -m bench.runner.p1 charge --recette \
  --prediction "$OUT/prediction-recette.json" --sortie "$OUT/charge-recette"; echo "recette code $?"
```

À regarder : deux lignes « n recherche(s) » (1 et 2), pic sous 640 Mio, aucun OOM. Le code de sortie de la recette ne compte pas.

Mesure (développement puis charge), script `~/planner-bench/mesure-p1.sh`, lancé par `nohup bash ~/planner-bench/mesure-p1.sh > ~/planner-bench/etat/p1.log 2>&1 &` ; environ 1 h 15 à 2 h :

```bash
#!/bin/bash
cd ~/planner-bench/mesure-p1 || exit 1
PY=~/planner-bench/venv/bin/python; OUT=~/planner-bench/etat/p1; PRED=$PWD/prediction.json
date -u +"debut %FT%TZ"; git rev-parse HEAD
for i in 1 2; do c=$((i + 1)); ( BENCH_CPUSET=$c BENCH_HOST_ID=serveur-1 taskset -c $c nice -n 10 \
  "$PY" -m bench.runner.p1 developpement --partie $i/2 --prediction "$PRED" \
  --sortie "$OUT/developpement-$i" --arret-partage "$OUT/arret-developpement"; echo "developpement partie $i code $?" ) & done; wait
"$PY" -m bench.runner.p1_rapport "$OUT/developpement-1" "$OUT/developpement-2" \
  --sortie "$OUT/rapport-developpement.json"; echo "rapport code $?"
BENCH_CPUSET=2,3 BENCH_HOST_ID=serveur-1 taskset -c 2,3 nice -n 10 "$PY" -m bench.runner.p1 charge \
  --prediction "$PRED" --sortie "$OUT/charge"; echo "charge code $?"
date -u +"fin %FT%TZ"
```

La confirmation (graines 501 à 503, `verdict-p1 --accord-chef`) ne se lance qu'après un développement FAVORABLE, une charge réussie et un nouvel accord du chef (commande dans le rapport CX-35 de Codex). Les résultats restent hors du dépôt : `travaux-planner\resultats-bench\p1\`.

## Questions

| N° | Question | Proposition | État |
|---|---|---|---|
| 1 | Lancer la recette courte puis la mesure de P1 ? | Oui, recette d'abord ; si elle est propre, le script de mesure | au chef, via « Coordination Cursor » |

## Reste à faire, dans l'ordre

1. Pousser `etude/mot-14-p1-mesure` (`89aa5608` et cette fiche).
2. Accord du chef : recette courte, puis mesure (développement, charge).
3. Lire `rapport-developpement.json` et `charge/charge.json`, écrire le compte rendu (avec la remarque R1 sur le pic cumulé), rendre le verdict au chef.
4. Confirmation seulement si FAVORABLE et avec l'accord du chef. `SOLVER_RECHERCHES=2` : décision du chef.

## Prompt de reprise

```text
Tu reprends MOT-14, chantier MOT, équipe 3 Solveur, piste P1 (portefeuille de graines), au stade de la mesure.
Lis AGENTS.md, docs/plan/suivi.md, puis sur etude/mot-14-p1-mesure (..\travaux-planner\mot-14-p1-mesure) :
bench/tasks/TASK-CX-35-p1-portefeuille.md, bench/tasks/TASK-CX-35-relecture.md,
docs/sessions/2026-12-24-etude-mot-14-p1-mesure-3.md.
État : M0 fini (24 déc., 16 h 43 UTC). prediction.json commité seul (89aa5608) : médiane 0,9852, q75 0,9904
(meilleur_de_2) ; M0 prédit que la médiane de P1 ne tiendra pas 0,97. P2 et P3 non retenues (#609, #622 en
brouillon). Le chef lance, s'il l'accorde, la recette courte de charge puis mesure-p1.sh (commandes dans la
fiche -3) ; résultats dans ~/planner-bench/etat/p1, copie dans travaux-planner\resultats-bench\p1\.
Suite : lire rapport-developpement.json et charge/charge.json (lecture seule), compte rendu et verdict au chef ;
confirmation 501-503 seulement si FAVORABLE et avec accord du chef. SOLVER_RECHERCHES=2 relève du chef.
Règles : aucun seuil changé après une mesure ; rien de réel dans le dépôt ; serveur en ssh -o BatchMode=yes
depuis PowerShell, lecture seule sauf délégation ; verrou de tests ; git add <fichiers> ; pas de push ;
pas de co-auteur ; suivi.md non modifié.
```
