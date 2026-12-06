---
name: optimisation-emploi-du-temps
description: Méthode mathématique pour étudier, comparer et améliorer le solveur d'emplois du temps de Planner (recherche opérationnelle, CP-SAT, MILP, recherche locale, bornes, preuve d'infaisabilité). À utiliser pour modéliser une contrainte, choisir un algorithme, expliquer un écart à l'optimum, proposer ou mesurer une amélioration du moteur, ou relire une affirmation sur ses performances.
---

# Optimisation d'emplois du temps

Le banc, le contrat et les preuves : `bench/`, `docs/SOLVER_AUDIT.md`, `docs/PROTOCOL.md`. Ce skill dit comment raisonner.

## 1. Poser le problème avant de coder

- **Variables** : pour chaque leçon l, un créneau s(l) et une salle r(l). Ne créer que les valeurs recevables (régime, suivant, indisponibilités, type, capacité, équipement) :
  le filtrage est la coupe la moins chère.
- **Structure** : conflits de personnes = coloration de graphe ; salles à créneau fixé = couplage biparti ; salles pour des séances de plusieurs créneaux = coloration d'intervalles.
- **Décomposition** : créneaux d'abord, salles ensuite. Exacte si l'on ajoute aux créneaux la **condition de Hall** : pour toute famille de salles S, le nombre de leçons
  dont les salles admissibles sont dans S ne dépasse pas |S| à chaque créneau. Suffisante pour des séances d'un créneau ; nécessaire seulement pour deux, d'où un contrôle par les salles et un repli.
- **Dur, intermédiaire, souple** : lexicographique. Ne jamais compenser du dur par un grand poids.
- **Objectif** : le ramener à un coût C ≥ 0 (constante pour les récompenses), sinon le gap n'a pas de sens.

## 2. Bornes et preuves

| Question | Outil | Ce que cela prouve |
|---|---|---|
| Infaisable ? | comptages (tiroirs, capacité, disponibilités), puis CP-SAT sur la **relaxation sans salles exactes** | relaxation infaisable ⇒ problème infaisable |
| Pourquoi ? | littéraux d'hypothèse, noyau insatisfiable, puis filtre de suppression | un ensemble minimal de contraintes en conflit |
| À quelle distance de l'optimum ? | borne de CP-SAT ou d'un MILP ; relaxation LP ; génération de colonnes | gap = (S − B) / S |
| Aucune borne informative ? | dire « borne faible » et publier l'écart au meilleur connu | rien de plus |

Une solution trouvée n'est pas optimale ; un temps dépassé n'est pas une preuve ; un statut annoncé se revérifie (`bench.verifier`).

## 3. Quel algorithme, pour quoi

| Méthode | Forte quand | Faible quand |
|---|---|---|
| Construction gloutonne | instance lâche | instance tendue : conflits résiduels |
| CP-SAT, faisabilité par créneaux | tendu, contraintes dures serrées | objectif riche, grande taille |
| Recherche locale (recuit, tabou, acceptation tardive) | améliorer longtemps un planning valide | sortir d'un domaine infaisable étroit ; aucune preuve |
| LNS et *fix-and-optimize* | gros gains par libération d'un jour, d'un enseignant, d'un groupe | sous-problème mal choisi |
| MILP (HiGHS, SCIP, CBC) | bornes, petits cas, affectation | emploi du temps complet : relaxation molle |
| Génération de colonnes | bornes par motif de journée | coût de mise en place |

Repères de la littérature : sur les instances universitaires réelles d'ITC-2007, les meilleurs résultats viennent de la **recherche locale** (tabou à voisinage composite, recuit) ;
ITC-2019 a été gagnée par une **matheuristique fix-and-optimize**. D'où la voie à privilégier ici : *valide d'abord, recherche locale ensuite, LNS pour finir*.

## 4. Voisinages utiles

Déplacer une leçon ; échanger deux leçons ; chaîne de Kempe (échanger deux créneaux sur une composante du graphe de conflits) ; réaffecter les salles d'un créneau entier
(couplage optimal) ; vider et reconstruire un jour, un enseignant, un groupe, les leçons en conflit. Viser d'abord les leçons qui **portent une pénalité**.

## 5. Vitesse

`évaluations par seconde` est la première mesure d'une recherche locale. Soupçonner, dans l'ordre : les règles qui regroupent par listes, les produits par feuille et par intervalle,
les calculs refaits à chaque coup. Alternatives : matrice de conflits précalculée, compteurs par (ressource, créneau), delta en temps constant. Mesurer avant et après, machine libre.

## 6. Règles de preuve

1. Hypothèse écrite avant la mesure, graines neuves pour conclure, trois jeux séparés (calibration, développement, validation scellée).
2. Même budget, mêmes fils, même machine ; échecs comptés ; PAR10 ; Wilcoxon apparié, taille d'effet, profils de Dolan et Moré.
3. Une amélioration moyenne qui dégrade une famille d'instances se publie avec la famille : chercher une **règle de choix**, pas une victoire moyenne.
4. Score incrémental = score recalculé, quel que soit l'ordre des coups : trier avec un départage total (défaut C1 de l'audit).
5. Réimplémenter les idées ; toute reprise de code va dans `THIRD_PARTY_NOTICES.md`.

## 7. Sources lues

- Ceschia, Di Gaspero, Schaerf, *Educational Timetabling: Problems, Benchmarks, and State-of-the-Art Results*, arXiv 2201.07525 (tableau 13 pour les bornes ; § 4.2 et § 4.3).
- Di Gaspero, Schaerf et al., formulation CB-CTT d'ITC-2007 ; ITC-2019, <https://www.itc2019.org> (inscription requise).
- À lire pour l'étude des solveurs : Holm et al. (fix-and-optimize, ITC-2019), Nagata 2018 (voisinage composite), Lindahl et al. 2018 (fix-and-optimize pour CB-CTT).
