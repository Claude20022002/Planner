# Problématique

Cette partie part des difficultés que les études de marché relèvent dans les écoles, puis en tire la question d'ingénierie à laquelle le reste du cahier répond.

## Ce que vivent les écoles

Les études du dossier `docs/etude-marche/` (onze concurrents, cinq ERP scolaires lus dans leur code et leurs avis, rapports sur les établissements par pays) décrivent les mêmes difficultés, d'un pays à l'autre :

- L'emploi du temps se fait à la main, dans un tableur, et se refait à chaque absence ou changement de salle. Un outil qui le calcule produit souvent un refus sans explication.
- Les outils sont lourds à mettre en route. Un ERP scolaire demande un consultant, des semaines de paramétrage, et une saisie des mêmes données dans plusieurs outils.
- Peu d'outils marchent hors ligne, ou sur le téléphone des élèves, alors que beaucoup d'élèves n'ont pas de téléphone, et la connexion est lente ou coupée.
- Les outils ignorent l'État du pays. Les formats d'export, la plateforme nationale, le calendrier scolaire sont ceux d'un autre pays.
- Les données des élèves partent chez des tiers sans que l'école le sache (envois sortants, services d'IA, statistiques).
- Les mises à jour cassent des choses, et on ne revient pas en arrière.

## La problématique d'ingénierie

> Comment bâtir un seul produit, assez sobre pour tourner sur un petit serveur et sur des téléphones modestes avec peu de réseau, assez complet pour remplacer plusieurs outils, assez sûr pour porter des données d'élèves mineurs, et assez modulaire pour qu'une école n'en active que ce qu'elle achète, avec un moteur de planification dont chaque refus s'explique ?

Elle se décompose en cinq tensions, que le reste du document traite :

| Tension | Ce qu'il faut tenir | Parties |
|---|---|---|
| Modularité contre cohérence | un socle commun, des modules indépendants, une table a un seul module propriétaire | 5, 6, 8 |
| Sobriété contre complétude | pages légères (EP-19), serveur modeste, beaucoup de fonctions | 7, 9 |
| Sécurité contre ouverture | isolation entre écoles, aucun envoi caché, aucune donnée de mineur sans cadre légal | 7, 10, 12 |
| Calcul contre explication | un solveur de contraintes dont les refus nomment la règle et proposent une solution (EP-4) | 6, 8, 9 |
| Vitesse de construction contre fiabilité | plusieurs agents et personnes écrivent le code ; rien ne se fusionne sans CI verte et plan visé | 11, 13 |

Table: Les cinq tensions de la problématique et les parties qui les traitent.

## Ce que les autres outils laissent ouvert

Le tableau résume la lecture des études (`01-concurrents`, `09-failles-erp-scolaires`, `14-reprendre-et-depasser`). Les niveaux de preuve (code lu, avis, page commerciale) sont dans les études, pas ici.

| Besoin | Ce qu'on observe chez les outils étudiés | Réponse de Planner |
|---|---|---|
| Emploi du temps expliqué | calcul sans explication, ou absent | moteur de contraintes ; chaque refus nomme la règle et le groupe (EP-4) |
| Mise en route | consultant et semaines de paramétrage | une école de 300 élèves en service en moins d'une heure avec un fichier réel (EP-1, à mesurer) |
| Hors ligne | rare, ou annoncé seulement | appel à la main hors ligne, emploi du temps lisible hors ligne (EP-3, EP-18) |
| Pays | outils d'un seul pays | aucune devise, aucun férié, aucun format de téléphone en dur (EP-18) |
| Données | envois vers des tiers non listés | liste publique des envois sortants, mise à jour à chaque PR (EP-13) |
| Mises à jour | une migration ratée est un incident | migrations « étendre puis contracter », retour arrière de l'image en une commande (EP-9) |

Table: Ce que les outils étudiés laissent ouvert, et la réponse de Planner.

## Conclusion

Les écoles font leur emploi du temps à la main, attendent des semaines la mise en route d'un outil, travaillent avec peu de réseau et voient leurs données partir chez des tiers. Planner y répond par un seul produit modulaire et sobre, sûr pour des données de mineurs, dont le moteur explique ses refus. Chaque tension renvoie aux parties qui la traitent ; la partie 3 en fait des objectifs et des exigences mesurables.
