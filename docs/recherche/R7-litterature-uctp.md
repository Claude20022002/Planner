# R7 · Ce que dit la littérature, et ce qu'on en garde

3 décembre 2026, chercheur (Claude n° 2), à la demande du chef. Étiquettes : *fait* (source lue, page ou section), *résumé*, **à vérifier**, *hypothèse*. Sources demandées par le chef : la revue d'Abdipoor et al., timetabler.com, un article d'examens sur JSTOR.

## 1. Abdipoor, Yaakob, Goh, Abdullah 2023 (*fait* : texte entier, PDF fourni par le chef)

*Meta-heuristic approaches for the University Course Timetabling Problem*, Intelligent Systems with Applications 19, 200253 (BIBLIO n° 32).

| Point | Ce que dit l'article | Ce qu'on en tire |
|---|---|---|
| Corpus | 151 articles trouvés, 45 gardés, 2015 à 2022 (tab. 3) ; méthodes exactes et CP **exclues** au stade 3 (§ 2) | revue de métaheuristiques seulement : elle ne dit rien de CP-SAT ni des bornes |
| Deux variantes | cours par cursus (CB-CTP, ITC-2007 piste 3) et cours après inscriptions (PE-CTP, piste 2) ; seul le PE-CTP a le sectionnement (§ 3.2) | notre modèle est du CB-CTP : groupes donnés, pas d'inscriptions individuelles (`MODELE_MATHEMATIQUE.md` § 2) |
| Contraintes | 9 dures, 7 souples (§ 3.3) | correspondance ci-dessous |
| Vainqueurs | ITC-2007 piste 3 : Müller 2009, hybride à grand déluge ; ITC-2019 : MIP (Holm et al.), puis MIP, puis recuit (tab. 6) | le recuit reste au niveau ; à ITC-2019, le MIP gagne |
| Mesures | qualité, faisabilité, vitesse ; somme pondérée ; même machine ; plusieurs exécutions et tests statistiques (§ 3.5) | déjà le protocole du banc (`bench/schemas/run_record.v1.json`) |
| Une solution ou une population | sur les jeux de référence, les méthodes à une solution dominent (recuit 5 sur 7) ; les populations servent surtout sur des cas réels et perdent aux ITC (§ 4.3, tab. 9) | confirme le choix du noyau (recuit et chaînes de Kempe) |
| LNS | Kiefer et al. 2017, ALNS : « 5 new best solutions » sur ITC-2007 piste 3 (§ 4.1.3) | appuie R5 et `PLAN-LNS.md` ; texte entier **refusé** (Springer, BIBLIO n° 27), détail des opérateurs **à vérifier** |
| Voisinages multiples | Song et al. 2021 (CMLS) : 6 voisinages dans un recuit, probabilités par deux règles fixées à la main, ce que les auteurs donnent comme limite (§ 5.2.1) | notre tirage par part de coût (E5 du plan LNS) répond à cette limite ; à mesurer |
| Connexité | Lewis et Thompson 2015 : un espace de solutions plus connexe donne de meilleures solutions (§ 5.1.1) | argument pour garder les chaînes de Kempe (`Voisinages.java:140`) |
| Robustesse | Gülcü et Akkan 2020, Akkan et al. 2022 : perturbations après publication (§ 4.1.1) | déjà dans R3 (BIBLIO n° 7) |
| Réglages | « the main drawback of meta-heuristics is the need for parameter setting » ; outil cité : irace (§ 4.3, § 6) | voir § 4, point 2 |
| Pistes | écart entre recherche et terrain ; mesurer la **généralité** d'une méthode, pas seulement son optimalité (§ 6) | c'est l'objet des profils de R2 : une méthode, plusieurs établissements |

**Correspondance des contraintes** (§ 3.3 contre `MODELE_MATHEMATIQUE.md` § 3) :
- HC1 et HC8 (pas deux cours en même temps pour un étudiant, un cursus, un enseignant) : h02, h03 ;
- HC2 (équipements) : h05, h06 ;
- HC3 (capacité) : h04 ;
- HC4 (une salle, un cours) : h01 ;
- HC5 et HC9 (créneaux permis, indisponibilités) : h08, h10 ;
- HC7 (tout placer) : c01 ;
- HC6 (ordre imposé) : aucune règle native, seulement par une contrainte déclarée, **à vérifier** ;
- souples SC1 à SC7 : *hypothèse*, SC5 (jours minimum) ≈ s02, s03 ; SC6 (compacité) ≈ trous ; SC7 (même salle) : **à recouper ligne à ligne**.

**Critique** (*fait*) :
- La revue classe, elle ne compare pas : aucun tableau de résultats chiffrés côte à côte.
- Goh et al. 2020 est « Hybrid (Collaborative) » au tableau 10 et « Simulated Annealing » au tableau 12.
- Les méthodes exactes (MIP, CP), qui gagnent ITC-2019, sont hors du champ.

## 2. TimeTabler (*fait* : 4 pages lues par un agent, timetabler.com, /timetabler/, /scheduling/, /staffcover/)

- **Public** : écoles et collèges, surtout au Royaume-Uni, de 11 à 18 ans.
- **Données** : jours et périodes, matières, salles, classes, enseignants et leurs disponibilités, puis un cursus en notation compacte (« 7AB DSS EF GHi »).
- **Trois modes** : « Interactively, Semi-automatically, Fully Automatically », mélangeables à volonté. En mode interactif, le logiciel :
  - propose les activités les plus contraintes d'abord (« top activities ») ;
  - montre les créneaux possibles, la raison des refus et un créneau recommandé.
- **Commande FIT** : des échanges en « musical chairs » de 2 étapes, que l'on peut étendre jusqu'à 16. C'est une **chaîne d'éjection de profondeur réglable** : la question de profondeur de R3 § 2.3, vue côté produit.
- **Règles** :
  - un enseignant n'est jamais à deux endroits à la fois (refus ferme) ;
  - deux classes dans une salle donnent un avertissement ;
  - 5 heures de français vont sur 5 jours différents « unless you tell it not to » : une règle par défaut, que l'on peut lever, comme le niveau d'un profil (R2).
- Le glisser-déposer existe (« Visual Builder Screen »), mais son PDF n'a pas été lu. Les interfaces : `R9-interfaces.md`.

## 3. Examens : sources fermées

- **JSTOR 3010580 : accès refusé** (contrôle anti-robot), et Semantic Scholar aussi.
  - *Hypothèse* : il s'agit de Carter, Laporte, Lee, *Examination timetabling: algorithmic strategies and applications*, JORS 47(3), 373-383, 1996. **À vérifier**.
- **Autres sources, toutes fermées** : la revue de Qu et al. 2009 (lien mort, 404) et la description de la piste examens d'ITC-2007 (serveur qui refuse la connexion).
- **Ce qui suit est donc à vérifier** (de mémoire) :
  - chaque examen a lieu une fois ;
  - plusieurs examens peuvent partager une salle ;
  - le coût central est la **proximité** : deux examens d'un même étudiant trop rapprochés ;
  - le modèle de base est une coloration de graphe.

**Demande au chef** : déposer les PDF (JSTOR, Qu et al. 2009, description ITC-2007 piste 1) dans `boites/claude-2/`. La fiche sera refaite sur texte.

## 4. Ce qu'on garde (propositions)

1. **Aucun changement de cap.** La littérature appuie notre pile :
   - recuit avec voisinages connexes ;
   - LNS par fenêtres ;
   - une méthode exacte comme témoin au banc (CP-SAT ; les MIP gagnent ITC-2019).
2. **Réglage automatique.** Les paramètres du recuit et de la LNS se règlent par une course de configurations (irace, cité § 4.3), sur les graines de calibration 1 à 99 seulement, jamais 301 à 303. *Hypothèse* : à chiffrer par le coordinateur.
3. **Généralité.** On mesure la même méthode sur les quatre profils de R2, et un réglage n'est pas propre à une instance. C'est la mesure que la revue réclame (§ 6).
4. **ITC-2019** (sectionnement compris) comme famille d'instances au banc : utile, puisque le chef veut aussi des groupes proposés (Q11 ; R8 § 2 bis).
