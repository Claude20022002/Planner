# CX-30 · Contraintes déclarées dans CP-SAT

Plan validé par le coordinateur le 5 décembre 2026 à 19 h 20. Base `808a4e04`.
Contrat [v1.4, § 3.4, 3.5 et 3.8](../BENCHMARK_CONTRACT.md).
Le convertisseur XHSTT de MOT-16a produit des contraintes aux niveaux `DUR` et `SOUPLE` et des leçons sans épinglage,
y compris les leçons d’ombre synchronisées. Le résultat attendu est de lever le refus des règles traduites pour ces 13 cas.

## Formulation

Les choix exclusifs existants `y[l,s]` et `z[l,r]` indiquent le créneau et la salle d’une leçon.
`jour[l,j]` somme les `y` du jour. Dans chaque liste, retenir une fois chaque identifiant de leçon présent, comme le
vérificateur. Conserver chaque occurrence de paquet et les deux côtés d’un paquet, même si leurs membres se recouvrent.
Toute conjonction ou présence utilisée dans un coût est réifiée dans les deux sens.

| Règle | Occurrences modélisées |
|---|---|
| `d_plafond SEANCES` | Pour chaque paquet et jour, côté `a`, `N = Σ jour[l,j]`, puis `max(0, N - seuil)`. Une leçon longue vaut une séance. |
| `d_plafond HEURES` | Pour chaque paquet et jour, côté `a`, sommer `(fin(s) − début(s)) × y[l,s]` pour les choix de ce jour, avec `finAvecSuivant` pour une leçon longue. Si `E = max(0, minutes − 60 × seuil)`, le compte entier `q ≥ 0` vérifie `60q − 59 ≤ E ≤ 60q`. En dur, imposer directement `minutes ≤ 60 × seuil`. |
| `d_ensemble EN_MEME_TEMPS` | Pour chaque paquet et heure `(jour, début)`, la présence d’une leçon à cette heure est la somme de ses sélecteurs correspondants, même si les identifiants de créneau diffèrent. Un OU indique la présence d’au moins une leçon de l’autre côté à cette heure. Compter une faute par leçon présente sans vis-à-vis, dans les deux sens. Un vis-à-vis peut servir plusieurs leçons. En dur, les présences des deux côtés peuvent être égalées à chaque heure. |
| `d_ensemble JAMAIS_LE_MEME_JOUR` | Pour chaque couple orienté `(a,b)` d’identifiants distincts, sommer les conjonctions de leurs présences par jour. Compter aussi `(b,a)` s’il figure dans le produit des deux côtés. |
| `d_ensemble JAMAIS_A_LA_SUITE` | Pour chaque couple orienté distinct, sommer les conjonctions des choix du même jour dont la pause `max(début(b) − fin(a), début(a) − fin(b))` est comprise entre 0 et 30 min, bornes incluses. Utiliser les fins réelles, y compris pour les leçons longues. En dur, interdire les couples de choix concernés. |
| `d_plage` par leçon | Pour chaque leçon visée, somme des `y[l,s]` pondérée par le nombre de créneaux occupés dans l’ensemble visé (0 à 2). Une liste de créneaux vide donne zéro. |
| `d_plage` par salle | Dès que la liste de salles est non vide, compter sur toutes les leçons libres. Multiplier le compte par créneau par la présence dans une salle visée (somme des `z` admissibles visés), via des conjonctions exactes. Une salle nulle ne compte jamais. En dur, interdire le choix conjoint d’un créneau touché et d’une salle visée. |

- **DUR.** Imposer zéro occurrence nouvelle, sur les entrées où aucune occurrence héritée ne peut se produire.
  Garder les refus actuels v1.4. Pour une règle dure déclarée, vérifier les placements fixes avant la recherche.
  Refuser une `PLAGE` par leçon qui touche une épinglée ou un plafond déjà dépassé par les épinglées seules.
  Refuser une paire `JAMAIS_*` épinglée déjà en faute et un paquet `EN_MEME_TEMPS` dont une épinglée
  n’a pas de vis-à-vis épinglé de l’autre côté à son heure. Dans ce dernier cas, une leçon libre peut la couvrir,
  ou Q39 peut classer la faute comme héritée. Le message précise cette limite et l’identifiant de la contrainte.
  Une épinglée couverte par une autre épinglée n’est jamais en faute pour ce paquet, quelle que soit la suite.
- **SOUPLE.** Ajouter `poids × occurrences` à `C` en `core` et `full`, même pour une affectation épinglée
  lorsqu’elle entre dans le décompte. Conserver la constante des vœux préférés. Vérifier les bornes des expressions
  avant de construire le modèle et refuser les coefficients ou domaines non représentables, y compris un `C`
  entier que l’interface de score du solveur ne peut restituer exactement.
- **Refus proposés.** `MOYEN` exige un ordre lexicographique que les preuves, bornes et trajectoires actuelles
  de CP-SAT ne publient pas. `SEANCES_A_LA_SUITE` exige des suites de voisins effectifs et
  `REPARTITION` un décompte de paires par écart de jours, hors des formulations de ce lot.
  Garder le refus contractuel avec calendrier. Une contrainte non prise en charge rend `error` avec sa raison.

## Passage par les adaptateurs

- Dans `common.py`, demander si l’adaptateur sait exprimer chaque contrainte. Partager le contrôle CP-SAT
  avec `prepare`, qui est aussi appelé seul. Utiliser la validation d’entrée existante. Conserver le refus actuel
  pour HiGHS, CBC et SCIP. Une contrainte connue mais impossible à satisfaire relève de la recherche et de sa preuve.
- Brancher la formulation déclarée au modèle complet. Écarter du départage par symétrie les leçons nommées
  dans une règle qui en dépend. Une fenêtre qui vise uniquement des salles ne distingue pas deux leçons identiques.
  Pour une instance déclarée, proposer de sauter la recherche préliminaire de témoin, dont le modèle est incomplet
  pour ces règles. Le modèle complet et le vérificateur gardent l’instance et l’empreinte d’origine.
- `engine.py` appelle actuellement `complexity()`, qui reconstruit la matrice MILP et refuserait encore l’instance.
  Proposer de rendre les champs de complexité commune nuls pour ces cas, comme le permet le schéma existant.
  Le rapport de mesure donnera les tailles CP-SAT natives. Les champs communs gardent leur sens MILP `core`.

## Recette

- Une micro-instance fictive par ligne de la table et par niveau annoncé. Construire les choix de sorte que la règle
  rende l’optimum précédent illégal ou modifie l’ordre des solutions. Résoudre avec l’entrée publique CP-SAT
  et comparer au coût minimal des affectations énumérées et scorées par `bench.verifier`. Vérifier chaque solution
  renvoyée par le même vérificateur, avec `objective`, borne et décompte souple concordants.
- Couvrir aussi les doublons et références de leçons absentes, les côtés vides et recouvrants, les débuts égaux
  avec créneaux différents, la symétrie entre leçons nommées, les pauses de 0, 30 et 31 min, le plafond de minutes
  à 0, 1, 60 et 61 min de dépassement et les deux créneaux frappés par une plage. Tester deux salles, le distanciel,
  une épinglée ignorée en mode salle, une épinglée admissible, une faute héritée et la limite Q39.
- Vérifier au moins un refus par motif et le maintien du refus MILP. Rejouer les suites des adaptateurs,
  générateur et vérificateur. Comparer les empreintes d’instances et de solutions des cas déterministes existants
  sans déclaration sur les deux versions, à réglages identiques.

## Mesure locale proposée

Partir de trois cas synthétiques déjà présents dans le jeu de développement `design` de
[`bench.runner.starts`](../runner/starts.py) : S3-easy, S3-tight et S4-easy, tous de graine 201.
Préparer pour chacun une variante avec les trois familles prises en charge à partir du témoin du générateur,
et faire confirmer sa faisabilité par le vérificateur. Conserver l’empreinte de chaque entrée mesurée.

- Sur chaque entrée déclarée, relever d’abord le refus de la base `808a4e04` (temps total, taille et recherche
  indisponibles), puis le résultat du nouveau modèle. Pour chiffrer le surcoût, résoudre aussi le jumeau sans
  déclaration à la base et après, même grille, ressources et leçons, avec sa propre empreinte.
- Compter les variables et contraintes du proto CP-SAT et ses octets sérialisés. Relever `t_build`, `t_search`,
  `t_total`, statut, objectif et borne. Même poste, même version d’OR-Tools, profil `core`, un fil, même graine,
  60 s par calcul (limite du protocole pour S3 et S4), sans indice de départ. Pour le différentiel de coût, désactiver la
  recherche préliminaire de témoin dans les deux branches du harnais local. Publier les temps bruts et les écarts
  par cas. Le résultat du jumeau donne un coût de référence pour la formulation, sans comparaison de qualité.

Le visa confirme la couverture, les refus, les trois cas de mesure et les champs de complexité commune nuls
avec déclarations. La recherche préliminaire de témoin est sautée avec déclarations et désactivée sur les jumeaux
des deux versions dans le harnais de mesure.
