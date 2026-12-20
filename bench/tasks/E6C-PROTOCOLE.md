# MOT-14 · Protocole E6c

E6c est une contre-mesure scellée d’E6b, préparée sur la révision `e2a37cba`. Le [protocole E6b](E6-PROTOCOLE.md) s’applique pour les mesures, les ressources, les seuils et les motifs d’invalidation.

## Partie A · Synthétique

`--jeu scelle` remplace uniquement les graines 201, 202, 203 par 301, 302, 303. Les scénarios, profils, variantes et répétitions restent ceux d’E6b, soit 120 instances et 720 passages. La commande sans option conserve le jeu de développement. La recette conserve ses six passages de développement.

## Partie B · ITC-2007

`--jeu itc2007 --itc-dossier <dossier>` lit comp02, comp04, …, comp20. Les dix sources restent hors du dépôt. Un fichier `.ctt` ou `.ectt` par instance est attendu. Les dix instances converties passent sans épinglage, dans les profils core et full, avec trois répétitions par moteur, soit 120 passages. Le SHA-256 de chaque source est enregistré dans `environnement.json`.

Le convertisseur CB-CTT applique la capacité dure de Planner, avec écrêtage à la plus grande salle. Il ne fournit ni règles déclarées, ni trajets intercampus, ni épinglées, ni témoin planté. Les règles sans données appropriées ne sont pas exercées, même en full. Une instance convertie infaisable reste dans la grille. Toute preuve disponible à la conversion est signalée et un échec des deux moteurs ne suffit pas à établir l’infaisabilité.

Chaque ligne contient la borne et le meilleur coût connus en UD2, ainsi que le coût UD2 recalculé pour un témoin complet dont les références permettent le calcul. Ce coût décrit les affectations. Sa présence ne garantit pas leur faisabilité. Les coûts UD2 et les références publiées servent de repères et les verdicts utilisent les critères de Planner.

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

## Exécution et rapport

Sur le serveur, reprendre la réservation de cœurs, l’image et les paramètres du protocole E6b. Employer un nouveau dossier de résultats pour chaque partie.

```bash
python -m bench.runner.e6 --jeu scelle --image planner-solver:cx27 --sortie <sortie-a>
python -m bench.runner.e6 --jeu itc2007 --itc-dossier <sources> --image planner-solver:cx27 --sortie <sortie-b>
python -m bench.runner.e6_rapport <sortie-a>
python -m bench.runner.e6_rapport <sortie-b>
```

Le rapport produit `rapport.md` et `rapport.json` dans le dossier de mesure. La réservation des cœurs et la stabilité des services voisins se contrôlent sur le serveur. Le rapport vérifie les éléments traçables.
