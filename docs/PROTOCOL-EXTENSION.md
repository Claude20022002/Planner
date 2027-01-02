# MOT-14 · Extension du protocole (proposition, **non figée**)

3 décembre 2026, agent principal. À valider par le chef, puis à reporter dans [PROTOCOL.md](PROTOCOL.md) en un commit, **puis** gel en un commit à part. Source : prompt v2 du chef (§ 8 et § 9) et décisions du 3 décembre. Aucun calcul de verdict avant le gel ; aucun résultat de verdict n'a servi à écrire ce texte.

## 1. Ce que le prompt v2 demande et que le brouillon n'a pas

| Demande (prompt v2) | État du brouillon | Proposition |
|---|---|---|
| **H7** : la qualité ne se dégrade pas de plus de X points de gap quand une famille de plus est activée, par contexte | absente ; **X n'est pas fixé par le prompt** | § 2 ; question 2 |
| Contextes scolaires croisés avec S1 à S6 | aucun | § 3 ; question 3 |
| Tableaux couvrants 2 à 2, puis 3 à 3 sur les familles critiques | E3 n'a qu'un facteur à la fois et un hypercube | § 4 |
| Contrôle de réalisme : instances publiques | absent | ITC-2007 **impaires** avant le gel ; les **paires** sont le juge extérieur (chef, 3 déc.), ouvertes une seule fois, après le gel |
| Couverture fonctionnelle par contexte | absente | part des familles du catalogue supportées, d'après [MATRICE_ECARTS.md](MATRICE_ECARTS.md) |
| Agrégation : moyenne géométrique décalée (1 s), PAR10, bootstrap 10 000 | contrat § 4 et § 6, à reprendre mot pour mot | repris |

## 2. H7

**Énoncé** : dans un contexte, activer une famille de plus ne dégrade pas le gap de plus de **3 points** (proposition ; même seuil que H3).

- *Mesure* : instances appariées, même graine, famille éteinte puis allumée ; le gap de chaque version est pris contre **sa propre** borne (§ 5 du protocole). Écart = gap allumé − gap éteint.
- *Réfutée si*, pour une famille et un contexte, la borne basse de l'intervalle à 95 % (bootstrap, 10 000 tirages) de l'écart **médian** dépasse 3 points.
- *Non évaluée* si l'une des deux bornes n'est pas informative (§ 5) : la cellule est publiée « borne faible », jamais comptée comme tenue.
- Correction de Holm sur toutes les cellules famille × contexte. Le nombre de cellules est écrit avant la campagne.

## 3. Contextes

Un contexte n'entre dans le verdict que si le générateur le construit et que ses paramètres ont une source. Les autres sont publiés « non évalués ».

| Contexte du prompt | Générateur au 3 déc. | Proposition |
|---|---|---|
| Référence (collège et lycée, S1 à S6) | oui (`specs.py`) | verdict, instances **synthétiques** |
| Supérieur privé | oui (`private_higher_ed.py`, 300, 800 et 2 000) ; 94 % des paramètres **supposés** (CX-07) | verdict **à part**, jamais moyenné avec la référence, marqué « paramètres supposés » |
| Lycée à options, barrettes ; formation professionnelle | profils seulement (recherche, R2) ; barrettes **reportées** (chef, Q5) | non évalués |
| Primaire, université à inscriptions individuelles, multi-sites, bilingue | non | non évalués |
| Crise | `perturb` (E7) | dans E7 seulement |

Calendrier (contrat v1.3) : instances datées dans le verdict **seulement si** CX-17 est fusionnée avant le gel ; sinon hors du protocole. Questionnaire : études de cas, jamais dans le verdict.

## 4. Tableaux couvrants

- **Drapeaux** (ce que le générateur sait éteindre et allumer) : deux campus ; indisponibilités ; vœux ; contraintes déclarées ; marge de capacité ; calendrier (si CX-17). La liste exacte est écrite au gel, avec les valeurs de chaque niveau. Les contraintes déclarées n'ont **aucun oracle exact** : elles ne sont pas dans H3 ni H7.
- **2 à 2** : couverture vérifiée par un test (toutes les paires de niveaux présentes au moins une fois), calculée par un script du banc, sans nouvelle dépendance. **3 à 3** sur campus, indisponibilités et vœux. Le tableau est déposé avec son empreinte avant la campagne.
- Plan : lignes du tableau × contexte × 3 graines de **calibration** pour le réglage, × 10 graines de verdict (1 000 à 1 009) après le gel. Hypercube latin (`scipy.stats.qmc`, déjà verrouillé) pour les variables continues (E3).

## 5. Autres corrections à reporter

1. Contrat v1.1 → **v1.3** ; niveau moyen (CX-13) et marge (CX-12) décrits comme exécutés.
2. **Machine** : § 4 dit « machine du chef » ; décidé depuis : serveur partagé, deux cœurs, machine témoin ([SERVER_PROFILE.md](SERVER_PROFILE.md)). `8 fils` devient **2** pour l'oracle du serveur ; les bornes longues peuvent tourner ailleurs.
3. **Versions mesurées** (chef, 3 déc.) : la version notée est le **noyau intégré au produit** (`FILTRE`, `etalonnage` non retenu), Timefold (`planner-fix`) en comparaison. L'intégration doit donc être **finie avant la campagne de verdict** ; elle est soumise au chef (aucun plan à ce jour). Le § 1 et le § 8 du protocole sont à réécrire en conséquence.
4. **H5** : réoptimisation depuis le planning **publié**, sinon le dernier état validé (chef). Latence du glisser-déposer : `bench/moves`, p95 par geste, en annexe sans note.
5. **Débit** : toute comparaison entre versions qui n'évaluent pas la même part des coups se lit en coups/s **et** en éval./s (leçon de CX-17) ; essais d'au moins 3 000 000 coups, 15 blocs appariés en rotation.
6. **Critères écrits et commités avant la mesure** ; un critère non tenu reste affiché même si une confirmation le contredit.
7. **Graines** : calibration 1 à 99 ; développement 201 à 203 ; 301 à 303 **scellées**, jamais dans une étude d'amélioration ; verdict 1 000 à 1 009, jamais ouvertes avant le gel.
8. **E7** : perturbations du prompt (absence, fermeture de salle, cours ajouté), plus « effectif en hausse », à comparer aux quatre de `transforms.perturb`. *Non vérifié* : que ces quatre couvrent les trois du prompt.

## 6. Note (chef, 3 déc., confirmé)

- **Une note sur 10 par contexte** (référence, supérieur privé), jamais moyennée : note sur 100 divisée par 10, intervalle à 95 %, et une note par critère. « NON FIABLE » dès qu'un planning annoncé faisable est invalide.
- **Poids** : temps 10 (au lieu de 20), **adaptation 10** ; qualité 25, contraintes 20, scalabilité 15, robustesse 10 et réoptimisation 10 inchangées ; total 100.
- **Juge extérieur** : ITC-2007 paires, dans la qualité, sans point de plus ; comparé aux meilleurs résultats publiés. Nos règles diffèrent d'ITC-2007 : la comparaison passe par `itc_cost` (`bench/public/cbctt.py`), dont la portée est à écrire avant l'ouverture.
- **Adaptation** : aucune formule. Piste (*non décidée*) : H7 et la part des familles du catalogue supportées, par contexte. À proposer au chef avant le gel.

## 7. Questions : réponses du chef (4 décembre) et reste ouvert

1. X de H7 : **3 points**, borne basse de l'intervalle (**décidé**).
2. Formule de l'adaptation (10 points) : **ouverte**, présentée après la relecture de R10 et le plan d'intégration du noyau ; **le gel attend** (décidé).
3. Le calendrier entre dans le protocole (**décidé** ; CX-17 est intégrée au banc, `cb030a4d`). Instances datées à ajouter aux contextes avant le gel : **à écrire**.
4. La note du supérieur privé porte, écrite sur elle-même, « 94 % de paramètres supposés » (CX-07) (**décidé**).

Estimation de durée : à produire par `python -m bench.runner <campagne> --estimate` après les réponses, avant tout lancement ; non calculée ici.
