# R2 · Modèles paramétrables : un solveur qui s'ajuste par configuration

3 décembre 2026, première version (coordinateur). Degrés comme en R3. Références : [BIBLIO.md](BIBLIO.md).

**Question.** Comment passer d'un établissement à l'autre **sans récrire le modèle** : compilateur `Compiler : (instance I, profil θ) → M(I, θ)` ?

## 1. Ce qui est établi

| Fait | Source | Degré |
|---|---|---|
| **XHSTT** : un format commun à 10 pays, où **chaque** règle (13 types au départ, 15 ensuite) est un gabarit : `Required` (dur ou souple), `Weight`, `CostFunction` (somme, somme des carrés…), `AppliesTo` (événements, groupes d'événements, ressources). Même l'affectation est une contrainte, donc tout peut être relâché | Post et al. 2012 [11] ; FAQ [12] | lu (passages) |
| **UTP** : langage propre au supérieur ; règles posées sur des **ensembles filtrés** de séances ; modèles MiniZinc et CHR derrière ; accepte solutions partielles et incohérentes (réparation) | Barichard et al. 2022 [13] | lu (passages) |
| **ITC-2019** : 19 types de règles de distribution, dures ou pénalisées, sur des groupes de classes | Ceschia et al. [14], Holm et al. [15] | lu (passages) |
| **MiniZinc** : modèle séparé des données ; familles en fichiers inclus | notre prototype `proto/` | fait |
| Lignes de produits (*feature models*) compilées en problèmes de contraintes, avec dépendances et exclusions entre options | Benavides et al. ; thèse METU [16] | *résumé* |
| Aucun système publié trouvé qui compile un **profil d'établissement** en modèle d'emploi du temps avec vérification de dépendances | recherche du 3 déc. | absence constatée, pas prouvée |
| **Optimisation inverse** : apprendre les poids d'un expert depuis ses décisions, pour un objectif linéaire sur tout ensemble avec oracle linéaire ; garantie de regret en $O(1/\sqrt T)$ | Bärmann et al. [17] | lu (passages) |
| **Choix d'algorithme** : sur CB-CTT, aucun algorithme ne domine ; cartes de l'espace des instances et sélection apprise | De Coster et al. 2022 [18] | *résumé* |

## 2. Ce que Planner a déjà (*fait*)

Le catalogue (498 paramètres, 18 familles, dépendances `requiert`, `borne`, `exclut`) et les six **contraintes déclarées** (`backend/services/moteur/contraintes/gabarits.js`) sont déjà des gabarits à niveau (impossible, indispensable, souhait). Le compilateur est donc une **généralisation** de ce qui existe, pas un système nouveau.
Écart : les 12 règles dures et 9 souples du profil sont **écrites en code** dans chaque moteur ; leurs constantes (10 places, 30 minutes) aussi.

## 3. Proposition : le profil θ

```text
θ = { version, base: "superieur_prive" | "lycee" | "formation_pro",
      modules: { calendrier: {actif, ...}, marge: {...}, declarees: {...}, stabilite: {...}, ... },
      regles:  { H11: {niveau: dur|moyen|souple|coupee, poids, parametres: {plafond_groupe, plafond_enseignant}}, S03: {...}, ... },
      ordre:   lexicographique [dur, moyen, souple] ; dans souple : somme pondérée, poids ∈ {0, 1, 3, 10, 30, 100} × pas de la règle,
      calcul:  {budget, moteur, reglage} }
```

- **Gabarit** = (identifiant, portée `AppliesTo` par filtre, paramètres typés, niveau, poids, fonction de coût). Une règle du noyau et une règle déclarée ont la **même forme** ; le profil dit seulement le niveau.
- **Composition** : `requiert` (marge → capacité), `exclut` (calendrier ⟂ contraintes déclarées en v1.3 : le contrat, § 3.7, exclut tout le calendrier, pas seulement `cmParRang`), `borne`. Vérifiée **avant** toute compilation ; un profil invalide est refusé avec une phrase (MOT-03).
- **Invariants testables** : (i) θ par défaut = modèle actuel **au bit près** ; (ii) couper une règle n'augmente jamais l'optimum ; (iii) deux profils équivalents donnent le même hash de modèle ; (iv) chaque règle active apparaît dans le rapport ou est refusée, **jamais ignorée**. Repris dans [R2-proprietes.md](R2-proprietes.md), avec des corrections : (i) se mesure contre le contrat, pas contre « le » modèle actuel ; (ii) est démontré sous quatre hypothèses, dont l'absence de repli, et il est faux pour les modules qui relâchent (marge, calendrier) ; (iii) ne vaut que dans un sens.
- **Formalisé** (3 déc., chercheur) : schéma [R2-profil.schema.json](R2-profil.schema.json) ; profils [profils/](profils/) (`theta0`, `superieur_prive`, `lycee`, `formation_pro`), avec une étiquette `decision` ou `hypothese` sur chaque valeur ; composition en sept pas ([R2-proprietes.md](R2-proprietes.md) § 1).
- **Trois moteurs, un profil** : le compilateur vise le noyau (compteurs), le prototype MiniZinc (fichiers inclus) et Timefold (`ConstraintWeightOverrides`). Une règle qu'un moteur ne sait pas tenir est refusée par lui (règle du contrat, § 3.6 et § 3.7).

## 4. Poids : d'où viennent-ils ?

| Méthode | Avec 3 répondants | Plus tard |
|---|---|---|
| Rangs E1 → poids par paliers (1, 3, 10, 30, 100) | **retenu** : étude de cas, jamais une moyenne | — |
| Comparaisons par paires E2 | contrôle de cohérence | AHP si ≥ 8 répondants (non lu) |
| Optimisation inverse sur plannings réels | impossible sans planning réel | **retenu** dès qu'un planning anonymisé arrive : $c$ tel que le planning observé soit presque optimal |
| Lexicographique entre groupes de règles | **retenu** pour dur, moyen, souple | interne au souple : à discuter |

## 5. Retenu / Écarté / À tester

- **Retenu** : gabarits à la XHSTT, portée par filtre (UTP), profil versionné, refus explicite, trois profils types.
- **Écarté** : un modèle par école ; un langage nouveau saisi par l'école (elle déclare des contraintes, MOT-13) ; apprentissage des poids sur 3 réponses.
- **À tester** : réglage automatique du noyau par caractéristiques (étalonnage déjà mesuré : −7,7 %, § 1 quater de `REFERENCE_SOLVERS_STUDY.md`) sur le jeu de calibration seulement.

Effort : schéma et vérification S, compilation noyau M, MiniZinc S, Timefold M. Risque : règles dont la composition change le sens (trous × calendrier) ; d'où les invariants.
**Expérience** : 3 profils × 10 instances ; invariants (i) à (iv) ; temps de compilation ; accord noyau / vérificateur / MiniZinc.
