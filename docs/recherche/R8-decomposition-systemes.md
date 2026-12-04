# R8 · Un système par problème, un système pour les assembler

3 décembre 2026, chercheur (Claude n° 2), à la demande du chef : « un système pour chacun et un pour les synchroniser et les assembler de manière cohérente ». Étiquettes : *fait*, *résumé*, **à vérifier**, *hypothèse*. **Rien n'est validé** : découpage, ordre et noms sont des propositions. Aucun code.

## 1. Trois niveaux, pour chaque système

On distingue **le métier** (ce que dit l'école), **le modèle** (variables, contraintes, objectif : `MODELE_MATHEMATIQUE.md`) et **le moteur** (algorithmes : noyau, CP-SAT au banc).

Chaque système ci-dessous a ses trois niveaux et **un vérificateur indépendant**. Le vérificateur est l'assurance contre la règle oubliée : un enseignant dans deux salles à la fois est refusé même si le moteur l'a laissé passer (c'est le rôle de `bench/verifier/`, *fait*).

## 2. Les six problèmes

| N° | Système | Décide | Reçoit | Nature | Difficulté |
|---|---|---|---|---|---|
| S0 | Données et calendrier (gestion de l'établissement) | rien d'optimisé : source unique des ressources, semaines, versions, publication | saisie, import | base de données | — |
| S1 | Enseignants | qui enseigne quel cours | services, compétences, vœux | affectation généralisée | NP-difficile en général (résultat classique). **Décision du chef (Q10)** : une donnée de l'école, donc S1 n'est pas construit pour l'instant |
| S2 | Cours et salles | créneau et salle de chaque séance | S0, S1, groupes | coloration de graphe généralisée avec salles | NP-difficile ; c'est **le noyau actuel** (*fait* : `MODELE_MATHEMATIQUE.md` § 2, § 3) |
| S3 | Groupes d'étudiants | **créer** les groupes (combien, lesquels) et **y répartir** les étudiants, ou les prendre tels que l'école les donne | inscriptions ou choix d'options ; S2 pour la répartition | partition et affectation avec conflits | NP-difficile (*résumé* : UniTime, BIBLIO n° 2). **Décision du chef (Q11)** : les deux modes, voir § 2 bis |
| S4 | Examens | période et salle de chaque examen | S0, S3 ou groupes, surveillants | coloration avec coût de proximité | NP-difficile (**à vérifier** : sources fermées, R7 § 3). **Décision du chef (Q9)** : dans le premier produit, après les cours |
| S5 | Synchroniseur | rien d'optimisé : ordre, réservations, retours, vérification globale | sorties de S1 à S4 | orchestration | § 4 |

**Pourquoi les salles restent dans S2.** À créneaux fixés, placer les salles est un couplage biparti, donc polynomial, si chaque séance occupe une seule case (*fait* : `MODELE_MATHEMATIQUE.md` § 3, lecture en graphe). Mais les séances doubles et les capacités le rendent difficile dans certains cas (Carter, Tovey 1992, BIBLIO n° 25, *résumé*). Surtout, fixer les heures avant les salles peut rendre les salles impossibles.

D'où la proposition : garder heures et salles **ensemble** dans le noyau (c'est déjà le cas). Le couplage biparti ne sert que de **réparation rapide des salles** après un geste (R3).

## 2 bis. S3 en deux modes (décision du chef, Q11 : « faire les deux »)

1. **Groupes donnés**. C'est le modèle actuel (`MODELE_MATHEMATIQUE.md` § 2) : l'école fournit classes et TD, et S3 ne fait rien.
2. **Groupes proposés**. Il faut alors les inscriptions ou les choix d'options de chaque étudiant (une donnée de plus dans S0). Deux temps :
   - **avant S2, créer les groupes.**
     - On découpe une promotion en $k$ groupes pour que les étudiants d'un groupe aient des choix compatibles.
     - Chaque groupe devient une ressource de S2.
     - C'est le « student grouping » (Badoni et Gupta 2015, cité par Abdipoor et al. § 4.2.2, *résumé*).
     - Le nombre et la taille des groupes sont bornés par les salles et le service des enseignants (une donnée, Q10).
   - **après S2, répartir.**
     - On affecte chaque étudiant à une séance de chaque cours, sans conflit, en équilibrant les effectifs.
     - C'est le sectionnement d'UniTime (BIBLIO n° 2, *résumé*).
   - **Le retour par S5** (§ 4) relie les deux temps : un étudiant impossible à placer renvoie un constat à la création des groupes ou à S2.
3. **Ce que cela change.**
   - **Le jeu ITC-2019 devient utile au banc** : il contient le sectionnement (R7 § 4).
   - **Il faut une mesure de plus** : la part d'étudiants placés sans conflit.
   - **Le contrat de S2 ne change pas** : un groupe proposé reste un groupe.
   - **Questions de produit** à poser quand S3 s'ouvrira : l'école garde-t-elle la main sur chaque groupe proposé ? peut-on changer un étudiant de groupe après la publication ?

## 3. Ce qui lie les systèmes

| Ressource partagée | Écrite par | Lue par | Risque d'incohérence |
|---|---|---|---|
| Enseignant × temps | S1 (qui), S2 (quand) | S4 (surveillance) | enseignant qui surveille pendant son cours |
| Salle × temps × semaine | S2 | S4 | examen dans une salle occupée par un cours, si les dates se chevauchent |
| Étudiant ou groupe × temps | S2, S3 | S4 | étudiant convoqué à deux examens ; groupe de TD sans séance compatible |
| Calendrier (semaines, jours fermés) | S0 | tous | une semaine fermée pour S2, ouverte pour S4 |

## 4. Le synchroniseur S5 (proposition)

1. **Un registre unique d'occupation**, par (ressource, créneau, semaine). Chaque système y réserve ce qu'il place, et S5 refuse toute double réservation entre systèmes : ce sont h01 à h03, appliquées par-delà les frontières des modules.
2. **Un ordre fixe** : S0, S1, S2, S3, S4. Chaque système reçoit les sorties en amont **figées** : épinglées au sens de c02.
3. **Un retour quand l'aval échoue.**
   - Le système en aval renvoie un **constat** : un petit ensemble de placements en amont qui rend son problème impossible. Par exemple : « le groupe G ne peut suivre A et B, placés au même créneau ».
   - S5 en fait une contrainte pour l'amont (« A et B pas au même créneau »).
   - L'amont relance en **réoptimisation minimale** (R3 : $x_0$ = état courant, peu de changements).
   - C'est une décomposition logique de Benders (*résumé*, nom de Hooker, **à vérifier**).
   - **Elle termine** : chaque retour ajoute une contrainte, et il n'y en a qu'un nombre fini. Si l'amont devient impossible, S5 le dit à l'utilisateur avec le constat, en une phrase.
4. **Une vérification globale à la fin.**
   - Toutes les règles dures sont recalculées sur l'assemblage entier, par un vérificateur qui ne partage pas de code avec les moteurs.
   - Rien n'est publié tant qu'elle échoue. C'est la garantie de cohérence demandée.
5. **Chaque système a son contrat versionné**, comme le contrat v1.3 pour S2. Un système se remplace sans toucher aux autres.

*Hypothèse* : peu de boucles, car S3 et S4 sont peu contraints quand S2 respecte déjà les groupes. À mesurer : nombre de boucles et temps total par établissement type.

## 5. Mesures demandées par le chef, et où elles sont

| Mesure | Au banc aujourd'hui (*fait* : `bench/schemas/run_record.v1.json`) | Manque |
|---|---|---|
| Temps jusqu'à la première solution faisable | `t_first` | — |
| Temps jusqu'à une bonne solution | `t_best`, `trajectory` | seuil « bonne » à fixer (par ex. 5 % du meilleur connu), *hypothèse* |
| Écart d'optimalité | `bound`, `gap_unified`, `gap_native` | bornes meilleures : R1, R4 |
| Score métier | `objective`, `medium_penalties`, `soft_penalties` ; par règle dans `summary` | — |
| Nombre de cours placés | non, sauf via les violations dures (c01) | champ `n_unplaced` (Q12) ; part placée `placed_share`, D4 puis D3 (contrat § 3.8, Q37) |
| Nombre de violations | `hard_violations` | — |
| Mémoire | `peak_rss_mb`, `oom` | — |
| P95 du temps | `t_total` par exécution ; le P95 se calcule sur les exécutions appariées | dans le résumé, **à vérifier** |
| Temps de réoptimisation | `assignments_changed` ; latence par geste : `move_record` (CX-18, Q3) | après la recette de CX-18 |
| Taux d'échec | `status`, `invalid`, `error` | agrégat par scénario |
| *En plus pour S5* | — | boucles du synchroniseur, temps de bout en bout, constats renvoyés |

## 6. Ordre de travail proposé

1. S2 reste le chantier : MOT-14, noyau et LNS.
2. S5, d'abord avec le registre et la vérification globale seulement : c'est utile même avec un seul système.
3. S4, les examens (Q9 : après les cours).
4. S3 en mode « groupes proposés » (Q11). Le mode « groupes donnés » existe déjà.
5. S1 n'est pas construit (Q10 : une donnée de l'école).

Le passage par plusieurs systèmes est un choix de produit et d'architecture : il remonte au chef (AGENTS.md, « Qui décide »). **Principe validé** (chef, 4 déc., 1 h 10, `decisions.md` `d0448717`) : un système par problème et un synchroniseur, en commençant par le registre d'occupation et la vérification globale (point 2) ; **aucun code avant un plan**.

**Campus éloignés** (décision du chef, 4 déc., 11 h) : quand séparer, ce que le registre synchronise, pratique des autres logiciels : `R8b-campus-separes.md`.
