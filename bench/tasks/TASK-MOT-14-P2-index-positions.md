# MOT-14 · P2 : mesure de l'index des séances par position

Branche de mesure : `etude/mot-14-p2-mesure`. C'est le banc de M0 (`etude/mot-14-m0`), plus le code de P2 (`refactor/mot-14-index-positions`). Elle ne se fusionne pas dans `main`.

Plan : l'étude `mot-14-optimisation-noyau.md`, § 9.2 et question 9, visée le 23 déc. La fiche courte de P2 est `docs/conception/moteur-planification/mot-14-index-positions.md`, sur la branche de P2.

## Les deux bras

- **Avant** : le noyau de `solver/` à `71a07faf`, le départ de P2 sur `main`. L'outil le compile depuis git, avec les outils Java du banc de l'arbre.
- **Après** : le noyau de l'arbre, c'est-à-dire avec P2.

Les deux bras utilisent la même commande mono-fil (`NoyauBanc`), la même graine et le même budget de coups.

## 1. Empreintes : identité à coups égaux (déterministe)

```powershell
& ..\bench-venv\Scripts\python.exe -m bench.runner.p2_empreintes --sortie <dossier hors du dépôt>
```

- 21 cas × 7 stratégies = 147 exécutions par bras, 500 000 coups, graine de recherche 1. Les 21 cas :
  - 9 instances E6 (graine 201, avec et sans épinglées) ;
  - privé 300 serré et privé 800 moyen ;
  - 10 variantes datées de ces deux instances privées (1, 2, 4 et 8 dates, vœux sur 16 semaines).
- L'empreinte couvre les coups, les évaluations, les coûts, les placements et les compteurs.
- **Critère : 147 identiques sur 147.** Une seule différence refuse P2.
- Aucune durée n'est mesurée, donc l'outil peut tourner sur un poste partagé.
- Sans `--profil-prive`, le supérieur privé est généré avec le profil supposé (les hypothèses du banc, sans donnée terrain).

### 1 bis. Les semaines réelles d'une école (HESTIM) : lancé par le chef seulement

Le chef l'a demandé le 23 déc. (« oui, ajoute l'option --reel »). Le jeu fictif ne prouve pas qu'une combinaison réelle de paramètres donne le même résultat, d'où ce contrôle sur les semaines de l'école.

- **Les semaines** : `instance-wNN.json`, au format du cas réel de CX-33. Elles sont validées par `bench.reel.charger` (schéma et empreinte du problème), puis exportées en profil `full` et sans départ, comme en production.
- **Le contrôle** : les 7 stratégies, 500 000 coups, avant/après. Critère : **toutes identiques**.
- **Ce que l'outil garde** : le journal ne contient que des empreintes, des comptes de coups et d'évaluations, et des coûts. Il ne garde ni libellé ni placement.
- **Données** : la sortie s'écrit hors du dépôt, et rien n'est copié dans le dépôt.
- **Limites** :
  - Ce sont des semaines sans calendrier. Le chemin daté du code modifié est couvert par les 10 variantes datées fictives du point 1.
  - Si l'export du banc refuse une semaine, l'outil s'arrête sur l'erreur : c'est un écart d'export à signaler, pas un verdict sur P2.

```powershell
& ..\bench-venv\Scripts\python.exe -m bench.runner.p2_empreintes --reel "<dossier des semaines, hors du dépôt>" --sortie "<dossier de sortie, hors du dépôt>"
```

L'option a été vérifiée sur les deux semaines fictives du dépôt (`bench/reel/fixtures`) : 14 identiques sur 14.

## 2. Débit : sur le serveur seulement, lancé par le chef ou le coordinateur

Le protocole est celui de CX-17 § 1 septies :
- 15 blocs de 3 000 000 coups ;
- départ planté, graine 201 ;
- les deux bras voisins dans le temps, ordre alterné ;
- trois scénarios : privé 300 serré, privé 800 moyen, privé 2 000 serré.

Chaque bloc vérifie aussi que les deux empreintes sont identiques ; sinon la mesure s'arrête.

**Critère (question 9)** : médiane appariée des coups/s après/avant **≥ 1,03 sur privé 800 moyen**, et **aucun scénario sous 0,98**. Le rapport donne aussi, sans seuil, les éval./s et un intervalle bootstrap à 95 % (10 000 tirages).

```bash
cd "$HOME/planner-bench/p2" && git rev-parse HEAD && git status --porcelain --untracked-files=no
PY="$HOME/planner-bench/venv/bin/python"; OUT="$HOME/planner-bench/etat/p2-debit"
PROFIL_PRIVE="<chemin du profil préparé du supérieur privé sur le serveur, celui de CX-17>"
BENCH_CPUSET=2 BENCH_HOST_ID=serveur-1 taskset -c 2 nice -n 10 "$PY" -m bench.runner.p2_debit mesurer --profil-prive "$PROFIL_PRIVE" --sortie "$OUT"
"$PY" -m bench.runner.p2_debit rapport "$OUT"
```

- Durée : 3 scénarios × 15 blocs × 2 bras = 90 exécutions de 3 000 000 coups, soit environ 15 à 30 min sur un cœur.
- Serveur libre, voisins inchangés pendant la mesure (règles d'E6).
- Les résultats restent hors du dépôt (`travaux-planner\resultats-bench\p2\` une fois rapatriés).

Pas de campagne E6 : à coups égaux le planning est le même, et seul le temps change (§ 9.2, point 3).

## Verdict

P2 est acceptée si les empreintes sont toutes identiques et si le débit tient le critère de la question 9. Elle entre alors en production avec la prochaine image du solveur, sans réglage. Retour arrière : l'image précédente.
