# MOT-14 · Protocole proposé pour E6b

Le chef gèle cette grille et ses seuils avant E6b, sur une révision identifiée. E6a prépare la campagne. E6b établit un résultat sur des cas synthétiques de développement. Le passage en production fait l’objet d’une décision du chef.

## Jeux et répétitions

| Axe | Valeurs proposées | Raison |
|---|---|---|
| Échelle et tension | S3 et S5, `easy` et `tight` | Croiser taille et tension sur les scénarios déjà utilisés en développement. |
| Graines d’instance | 201, 202, 203 | Réutiliser le jeu de développement. Les graines 301 à 303 et les instances ITC-2007 paires restent scellées. |
| Règles | `core` avec s09 à 0, `full` avec les neuf poids par défaut | Raccorder les mesures historiques au profil complet utilisé par le produit. |
| Épinglées | Aucune, saine, collision de salle, indisponibilité, salle hors liste | Rejouer les cinq cas B1 avec le même problème de départ pour chaque combinaison. La faute attendue est nulle pour les deux premiers et vaut une occurrence pour chacun des trois autres. |
| Répétitions | 3 par moteur et instance | Prendre une médiane et rendre visibles les variations dues à la limite de temps. |

La grille contient **120 instances** et **720 calculs**, soit 360 paires. La part de cas avec épinglage est fixée à 80 % pour exercer chaque régression à poids égal dans la grille. Dans ces cas, on propose de figer 10 % des séances du témoin planté, arrondis à l’entier inférieur avec un minimum d’une séance, puis d’ajouter les occupations B1. Le même tirage déterministe est utilisé par toutes les variantes à graine et scénario égaux. Ce taux fait travailler les moteurs autour de plusieurs séances déjà fixées tout en laissant l’essentiel des séances à placer. Ces proportions décrivent la grille expérimentale. Les taux sont aussi ventilés par variante et par profil.

Chaque paire reçoit la même instance, la même graine de génération, le même nombre de fils de recherche (1), le même budget demandé (60 s, comme la campagne de développement) et les mêmes ressources. L’ordre des moteurs alterne entre paires. Les moteurs conservent leurs graines internes et leur arrêt sans progrès livrés par le service. Une durée identique laisse donc la variabilité liée à l’horloge. Les répétitions et les trajectoires brutes permettent de la constater.

## Mesure et traces

- Avant : Timefold par le service avec `SOLVER_MOTEUR=timefold`. Après : noyau par le service avec `SOLVER_MOTEUR=noyau`. Un conteneur neuf de la même image immuable, plafonné à 2 processeurs et 1 Gio, par calcul. Les deux moteurs sont exécutés sur le même hôte, en séquence, sur les cœurs réservés au banc.
- Une chauffe JVM minimale identique précède chaque calcul. Le temps du calcul court du POST à la réponse finale. Le plafond externe est le budget demandé + 2 s pour l’API et les lectures. À échéance, le banc demande l’arrêt puis retire le conteneur. Un témoin reçu durant le délai avec arrêt externe reste consultable et compte comme expiration dans le verdict E6.
- `passages.jsonl` porte le `run_record.v1` validé, la répétition, la variante, le verdict E6 et les objets bruts `moteur` et `fautesHeritees` quand le service les fournit. Les champs absents valent `null` dans la trace. La trace distingue les fautes nouvelles, les fautes héritées et le coût d’un partiel. L’image, la révision, l’hôte et le pic de mémoire du cgroup sont consignés. La graine reportée est celle du générateur. Le nombre de pas Timefold est consigné quand le journal le fournit, et celui du noyau reste indisponible dans l’API CX-27.
- Le vérificateur recalcule complétude, fautes, niveau moyen et coût `C`. Il établit le statut du témoin. Pour le verdict E6, `resolu` exige en plus que le moteur demandé fournisse lui-même le témoin dans le délai. Un relais vers Timefold reste un échec du noyau. Il garde sa propre ligne et son propre verdict, même si son témoin est faisable. Un partiel valide reste un partiel. Pour le comparer, lire D4 puis D3, en fractions exactes de minutes, puis le coût sur les séances placées.
- Publier les deux lignes de chaque paire et le protocole gelé, y compris les pertes de Planner. Par profil et par variante, publier les effectifs et taux de chaque verdict, la médiane et le P95 de temps, le PAR10, le pic mémoire maximal, les niveaux moyens et coûts des paires résolues des deux côtés. Pour les partiels, publier D4, D3 et le coût des séances placées. Les témoins synthétiques et les répétitions restent accessibles pour rejouer le verdict avec le vérificateur.

## Critères proposés avant mesure

Les dénominateurs des taux sont tous les passages du moteur dans la strate indiquée. Chaque répétition compte. Une paire associe même empreinte, profil et répétition.

| Critère | Seuil proposé | Raison |
|---|---|---|
| Complétude | Au moins 95 % de `resolu` pour le noyau dans chaque profil, et au moins le taux de Timefold dans chaque combinaison profil × variante. | Fixer un niveau de service et empêcher qu’un gain global masque une régression sur l’épinglage. |
| Planning utilisable | 0 témoin vide ou inutilisable du noyau dans les paires où Timefold rend un complet ou un partiel avec au moins une séance libre placée. Les relais ne satisfont pas ce seuil. | Reprendre l’exigence du plan d’intégration pour chaque requête de comparaison. |
| Fautes nouvelles | 0 faute dure nouvelle, 0 référence invalide et 0 épinglée déplacée dans les témoins rendus par le noyau. | Une seule faute nouvelle suffit à rompre le contrat de déploiement. Les fautes héritées sont publiées séparément. |
| Relais | 0 % de relais pour satisfaire le critère de bascule. | La note doit évaluer le noyau seul. La trace du relais reste utile au produit. |
| Mémoire | Pic cgroup strictement inférieur à 1 024 Mio pour chaque passage du noyau et 0 OOM. | Le plafond de déploiement est de 1 Gio. E6 mesure un calcul à la fois, en complément de l’épreuve concurrente d’E4. |
| Temps | PAR10 médian du noyau au plus égal à 110 % de celui de Timefold dans chaque profil. Comparer aussi le P95 et le temps de la première solution faisable. | Tolérer jusqu’à 10 % d’écart sur le temps médian tout en incluant les erreurs, les partiels, les expirations et les relais. Imputer 600 s à chacun de ces passages, ainsi qu’aux résultats invalides. Pour `resolu`, prendre `t_total`. |
| Niveau moyen et coût | Sur les paires résolues des deux côtés, au moins 95 % des niveaux moyens du noyau sont au plus égaux à ceux de Timefold. À niveau moyen égal, le ratio médian apparié `(C_noyau + 1) / (C_Timefold + 1)` est au plus 1,10 par profil. | Contrôler la qualité lexicographique et comparer le coût sur des paires comparables. Le décalage d’un point permet de traiter les coûts nuls. Publier le nombre de paires admissibles, même nul. |

## Exécution invalide

Suspendre E6b et garder les données brutes si un passage est apparié à une autre empreinte, demande un budget différent de 60 s, reçoit un budget différent du budget demandé, utilise une autre image ou un autre hôte, ou ne peut pas être attribué à son moteur dans la réponse du service. Pour un rejet HTTP 4xx explicite ou une expiration avant la première réponse, publier l’échec avec le moteur demandé par la commande. Une erreur de transport distincte d’une expiration, une réponse HTTP 5xx, un témoin du générateur incohérent, un cgroup non mesurable sur le serveur hors OOM, un dossier de résultats interrompu, un passage manquant ou en double, une campagne concurrente sur les mêmes cœurs ou un changement des services voisins invalident la comparaison. Le rapport garde les échecs métier, les expirations, relais et OOM comme résultats. Une exécution invalidée se rejoue dans un nouveau dossier avec le même protocole gelé.

## Commandes

Depuis la racine du dossier de travail, recette de trois instances sur le poste du coordinateur. Contrôler six lignes, les configurations des deux moteurs, le verdict du vérificateur et la conservation de la faute héritée sur le cas de collision. La recette utilise 5 s par calcul, la borne basse du service.

```powershell
& ..\bench-venv\Scripts\python.exe -m bench.runner.e6 --recette --image planner-solver:cx27 --sortie results/e6-recette-cx29
```

Contrôle hors Docker du jeu et comptage des passages.

```powershell
& ..\bench-venv\Scripts\python.exe -m bench.runner.e6 --verifier-jeu
& ..\bench-venv\Scripts\python.exe -m bench.runner.e6 --estimate
```

Après visa du chef, depuis la racine du banc sur le serveur, avec l’image CX-27 disponible et vérifiée contre la recette. Préparer la réservation de cœurs et consigner l’état des voisins suivant le [profil du serveur](../../docs/SERVER_PROFILE.md).

```bash
BENCH_CPUSET=2,3 BENCH_HOST_ID=serveur-1 choom -n 1000 -- taskset -c 2,3 nice -n 10 \
  "$HOME/planner-bench/venv/bin/python" -m bench.runner.e6 \
  --image planner-solver:cx27 --sortie "$HOME/planner-bench/etat/e6b-cx29"
```
