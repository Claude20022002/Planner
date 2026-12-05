# MOT-14 · Profil du serveur de mesure

3 décembre 2026. D'après la recette EXP-01 du 15 novembre ([serveur-2026-11.md](recette/serveur-2026-11.md)) ; **à rafraîchir par `preparer.sh`**, que le chef lance.
Aucune adresse, aucun nom de machine ici : le dépôt est public.

| Mesure | Valeur (15 nov.) | Conséquence |
|---|---|---|
| Processeur | 4 cœurs virtuels, modèle Haswell, un fil par cœur | deux cœurs au banc (`2,3`), deux à n8n ; `threads = N` vaut **2**, pas 8 |
| Mémoire | 7,6 Gio, 6,5 disponibles, **pas d'échange** | un manque tue des processus : ceux du banc se désignent victimes (`oom_score_adj` 1 000), et un garde-fou arrête tout sous 900 Mio libres |
| Disque | 66 Go libres | large |
| Système | Debian 12, Docker 29.4.3, cgroup v2 | `docker --cpus --memory --cpuset-cpus` disponibles |
| GPU | à relever ; aucun attendu | pas de solveur GPU (Phase 5) |
| Voisins | n8n, sa base, Traefik, qdrant ; d'autres depuis peut-être | machine **partagée** : bruit à mesurer |
| Droits | compte `debian`, groupe `docker` | aucun `sudo` n'est utilisé |

## Règles d'exécution

1. Tout vit dans `~/planner-bench` ; rien n'est installé dans le système, Docker n'est ni mis à jour ni redémarré, n8n n'est jamais touché.
2. Une campagne à la fois, en tâche de fond, reprise possible (chaque calcul fait est écrit aussitôt).
3. Photo des autres conteneurs avant et après : un changement est signalé dans le message de fin.
4. Messages : départ, fin, arrêt, garde-fou. Ils ne portent ni adresse ni nom.

## Bruit de mesure

Une **instance témoin** (S2-medium, graine 1, `planner-fix`) est rejouée toutes les vingt exécutions et à heures différentes. La campagne est valable si le CV de son débit d'évaluation reste
sous 10 % ; sinon les temps de la période sont publiés avec la mention « machine bruitée » et n'entrent pas dans la note de temps.

## Ce que la machine change

Elle est plus lente qu'un poste récent, mais c'est la **machine de production visée** : ses temps valent plus que ceux d'un portable. Les oracles y seront plus faibles (2 fils) : les
longues résolutions qui donnent les bornes peuvent tourner sur le poste du chef, la nuit, car une borne ne dépend pas de la machine.

## Durées estimées

Par `python -m bench.runner <campagne> --estimate`, au pire cas. Ordre de grandeur du protocole actuel, avant l'extension multi-contextes : 15 à 25 h de calcul séquentiel. Les
contextes de la v2 multiplient ce volume ; les tableaux couvrants (2 à 2) le contiennent. Chiffre exact au gel du protocole.
