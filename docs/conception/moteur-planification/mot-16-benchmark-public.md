# MOT-16 · Benchmark public du solveur — conception

| | |
|---|---|
| Module | [MOT](../../plan/modules/MOT-moteur.md) (partie de Planification) · **aucun chantier ouvert** : plan seulement (chef, 5 déc.) |
| Branche | `etude/mot-16-benchmark-public` (ce plan) ; le code viendra sur une branche à part (question 15) |
| Rédigé par | Claude Code (Opus 5.5), Claude n° 2, le 2026-12-05 |
| Plan d'ensemble | [mot-15-solveur-vendu.md](mot-15-solveur-vendu.md), § 5 et § 7, **validé** par le chef le 5 déc. avec ses dix propositions |
| **Validé** | **chef, 5 déc., vers 15 h 30** (message à Claude n° 2 : « je valide le plan MOT-16a ») ; ses dix questions (2, 3, 4, 6, 7, 9, 10, 11, 12, 18) n'ont pas encore de réponse : ce qu'elles bloquent attend (colonne « Bloque ») |

Aucune ligne de code et aucune mesure avant la ligne « Validé ». Les sources sont listées à la fin, avec leur date de lecture.

## 1. Objet et critère de « terminé »

Publier un benchmark du solveur de Planner sur des instances publiques, que n'importe qui peut relire et refaire, face à la meilleure solution connue, à Timefold 1.35 et à OR-Tools CP-SAT. MOT-15 le découpe en deux :

- **MOT-16a** : lecteurs et convertisseurs des jeux publics vers le contrat du banc, retour au format officiel, validateurs officiels branchés, rapport de couverture, mesures internes ;
- **MOT-16b** : protocole figé, campagne sur le serveur du banc (lancée par le chef), fichiers publiés.

**Terminé** quand :

1. pour chaque jeu retenu, un script télécharge les instances à leur source officielle, vérifie leur empreinte, les convertit, et dit pour chaque instance ce qui est traduit, approché ou ignoré ;
2. chaque solution, de chacun des trois solveurs, est reconvertie au format officiel et jugée par le **validateur officiel** du jeu ; un écart entre notre calcul du coût et le sien bloque la publication ;
3. le protocole est commité et figé **avant** la première mesure de verdict (limites de temps, graines, machine, indicateurs, liste des instances avec leur empreinte) ;
4. les résultats sont publiés **tous**, y compris ceux où nous perdons et les instances que nous ne savons pas traiter, avec la limite de temps à côté de chaque chiffre (réponse du chef à la question 2 de MOT-15) ;
5. une personne extérieure peut, avec les fichiers publiés : revérifier chaque solution avec le validateur officiel ; relancer Timefold et CP-SAT ; relancer notre solveur par l'API d'essai quand MOT-15 existera.

## 2. Ce qui existe

Lu le 5 déc. sur `origin/etude/mot-14-banc-solveur` (le banc n'est pas sur `main`) :

| Élément | Où | Réutilisé pour MOT-16 |
|---|---|---|
| Contrat du banc **v1.4** (v1.3 : calendrier ; v1.4 : épinglées et planning partiel) | `bench/BENCHMARK_CONTRACT.md` | format d'entrée unique ; aucun changement demandé par ce plan (§ 4.2) |
| Vérificateur indépendant, 20 règles, confronté au score natif (0 écart sur 100) | `bench/verifier/` | contrôle interne avant le validateur officiel |
| Adaptateurs Timefold (service de Planner) et CP-SAT (OR-Tools **9.15**) ; noyau | `bench/adapters/timefold/`, `bench/adapters/cpsat/`, `bench/kernel/` | les trois solveurs mesurés |
| Lanceur : temps imposé de l'extérieur, `run_record.v1`, journal en ajout seul | `bench/runner/`, `bench/schemas/` | repris tel quel |
| Statistiques : quantiles, bootstrap 10 000 tirages, Wilcoxon, Holm, profils de Dolan et Moré | contrat § 6, `docs/PROTOCOL.md` § 7 | repris |
| Profil du serveur, instance témoin du bruit (CV < 10 %) | `docs/SERVER_PROFILE.md` | repris |
| **ITC 2007 déjà lu** : `parse`, `convert` vers `instance.v1`, `itc_cost` (coût UD2), bornes et meilleurs coûts de Ceschia et al. (tableau 13) | `bench/public/cbctt.py` (91 lignes) | base du convertisseur ITC 2007 |
| Fichiers `comp01.ctt` à `comp21.ctt` | `..\travaux-planner\instances-publiques\cbctt\`, hors dépôt ; **source et date de téléchargement non notées** | à remplacer par un téléchargement tracé (étape 1) |
| Numéros **pairs** d'ITC 2007 scellés : « juge extérieur » de la note sur 10, ouverts une seule fois après le gel du protocole de MOT-14 | `docs/PROTOCOL-EXTENSION.md` § 6, `bench/runner/starts.py` | question 5 |
| Supérieur privé simulé (300, 800, 2 000 étudiants × 3 tensions), « 94 % de paramètres supposés » | `bench/generator/private_higher_ed.py` ; profil préparé hors dépôt (`..\travaux-planner\donnees-terrain\prepared\`) | jeu « profils de MOT-14 » (question 10) |
| Timefold **1.35.0** | `solver/pom.xml` | adversaire, version publiée |

Ce qui gêne : le banc vit sur des branches de MOT-14 non fusionnées ; le contrat ne sait pas dire une semaine de 7 jours, une séance de plus de 2 créneaux, plusieurs rencontres liées d'une même classe, ni la répartition des étudiants ; `contraintesDeclarees` est refusé avec `calendrier` (v1.3, § 3.7). Ces limites décident de ce qui est mesurable (§ 4.2).

## 3. Questions et réponses

« Décide » : chef, ou coordinateur quand la question est réversible et interne au module (AGENTS.md).

| N° | Question | Proposition | Décide | Réponse | Bloque |
|---|---|---|---|---|---|
| 1 | La mission dit contrat **v1.3** ; la v1.4 existe (épinglées, partiel). Laquelle ? | **v1.4**, qui vaut v1.3 sans épinglée et avec une solution complète ; les convertisseurs n'écrivent que des champs de v1.3 ; un planning partiel est publié « non faisable », jamais classé | coordinateur | retenue, coordinateur, 5 déc. | étape 2 |
| 2 | ITC 2019 demande ce que Planner n'a pas : répartition des étudiants, motifs de jours et de semaines d'une même classe, 19 types de contraintes de distribution, dont beaucoup obligatoires (§ 4.2.3). Que fait-on ? | MOT-16a **lit** ITC 2019 et publie son **rapport de couverture**, instance par instance. Une instance n'est mesurée que si toutes ses contraintes obligatoires sont traduites ; les autres figurent dans le tableau, « non prise en charge », avec la raison. Étendre le modèle de Planner (répartition des étudiants, motifs) est un **choix de produit**, à décider à part | chef | | étape 4 |
| 3 | Le site d'ITC 2019 ne donne les instances et le validateur qu'**après inscription**. Crée-t-on un compte ? | oui : un compte au nom du projet, créé par le chef ; jeton éventuel hors du dépôt. On **valide** nos solutions sans les **déposer** au classement du site (un dépôt les rend publiques là-bas) | chef | | étape 4 |
| 4 | Aucun des trois jeux n'écrit de licence ni de droit de redistribuer (§ 4.1). Que publie-t-on ? | **Ne jamais copier** les instances, ni dans le dépôt ni dans les fichiers publiés, ni leurs versions converties ; publier un **manifeste** (nom, adresse officielle, SHA-256) et le script qui télécharge et convertit. Publier nos solutions et nos résultats. Le chef écrit aux trois responsables pour demander l'accord de redistribuer ; sans réponse, on lie sans copier | chef | | étape 1 |
| 5 | Les numéros pairs d'ITC 2007 sont le juge scellé de la note sur 10 de MOT-14. | MOT-16 ne les touche pas **avant** le verdict de MOT-14. Ensuite, les 21 entrent au benchmark ; le tableau marque « vue pendant le réglage » (impaires) ou « jugée une fois » (paires) | coordinateur | retenue, coordinateur, 5 déc. | étape 5 |
| 6 | Limites de temps ? | **60 s, 300 s et 1 800 s**, annoncées dans le protocole figé. 60 s : 5 graines par instance ; 300 s : 3 graines ; 1 800 s : 3 graines sur **8 instances** tirées au hasard dans le protocole. Estimation : environ **100 h de calcul** (§ 4.3), à confirmer par `--estimate` | chef | | étape 5 |
| 7 | Quelle machine ? | Le **serveur du banc** (deux cœurs au banc, machine partagée), avec l'instance témoin ; publié tel quel, mention « machine partagée ». Louer une machine dédiée deux à trois jours est l'autre voie (coût à chiffrer) | chef | | étape 6 |
| 8 | Combien de fils ? | **1 fil** pour les trois solveurs dans les tableaux principaux (le service de Planner n'en a qu'un) ; CP-SAT à 2 fils en annexe, marqué | coordinateur | retenue, coordinateur, 5 déc. | étape 5 |
| 9 | Formule de l'écart à la meilleure connue ? | `(S − M) / M × 100`, la formule de la littérature ; si `M = 0`, on publie `S` en valeur absolue. `M` et sa date sont figées au gel du protocole, source citée. Le `gap_unified` du contrat reste interne | chef (publication) | | étape 5 |
| 10 | Publie-t-on des instances du supérieur privé de MOT-14 ? | oui, **les instances générées** (synthétiques, identifiants numériques) avec de nouvelles graines **2 000 à 2 004**, après un contrôle de neutralité relu par le coordinateur ; **jamais le profil préparé**, tiré de données de terrain. Étiquette « 94 % de paramètres supposés » sur chaque ligne | chef | | étape 5 |
| 11 | Le dépôt est « tous droits réservés » (question 10 de MOT-15). Or « chacun peut refaire la mesure » suppose de pouvoir lancer nos scripts. | Une licence à part pour le **kit du benchmark** (scripts de téléchargement, conversion, validation) et pour les **résultats** ; le noyau reste fermé. Laquelle : décision légale du chef, après avis compétent | chef (légal) | | étape 6 |
| 12 | Où mettre les fichiers publiés ? | Synthèses et `run_record` dans `results/public/` du dépôt ; solutions au format officiel dans une **archive de version GitHub** créée par le chef (fichiers volumineux pour ITC 2019) | chef | | étape 6 |
| 13 | Poids des règles dans les instances converties ? | des poids **alignés sur le coût officiel** quand une règle de Planner l'approche (ex. CB-CTT : jours minimaux, poids 5, sur `s02`), écrits dans chaque convertisseur, les mêmes pour les trois solveurs | coordinateur | retenue, coordinateur, 5 déc. | étapes 2 à 4 |
| 14 | Un adversaire refuse une instance (ex. calendrier non pris en charge). | publié « refusé », avec la raison ; ce n'est ni une victoire ni une défaite pour nous | coordinateur | retenue, coordinateur, 5 déc. | étape 5 |
| 15 | Le banc n'est pas sur `main`. D'où part la branche de code ? | de la branche du banc la plus récente au moment de commencer (`etude/mot-14-banc-solveur` aujourd'hui), ou de `main` si le banc y est fusionné | coordinateur | retenue, coordinateur, 5 déc. | étape 1 |
| 16 | Archive XHSTT ? | **XHSTT-2014** (25 instances choisies par les responsables, 12 pays) ; pas l'archive complète (48), ni les artificielles | coordinateur | retenue, coordinateur, 5 déc. | étape 3 |
| 17 | Quel validateur pour XHSTT et ITC 2007 ? (relecture du 5 déc., 15 h, § 4.1) | XHSTT : **KHE 2.15 compilé chez nous** (GPL-3.0 : on l'exécute, on ne le redistribue pas), HSEval en ligne pour recouper quelques solutions. ITC 2007 : **`validator.cc` d'Udine** compilé chez nous, téléchargé à sa source de QUB ; la copie de `potassco/teaspoon` sert seulement si QUB reste injoignable, après comparaison des deux fichiers. Un jeu sans validateur qui tourne est publié « non validé officiellement » et reste hors du verdict | coordinateur | retenue, coordinateur, 5 déc. | étape 1 |
| 18 | Identifiants : MOT-15 propose MOT-16 ; le plan dit qu'une fonction nouvelle prend `EDT-`. | garder **MOT-16a** et **MOT-16b**, déjà employés dans le plan validé | chef | | non |

## 4. Solution

Principe : **ce qu'on ignore se paie au validateur officiel.** Chaque instance publique est convertie au contrat du banc, résolue par les trois solveurs, puis chaque solution revient au format officiel et passe le validateur du jeu. Une contrainte que notre modèle ne sait pas dire n'est pas cachée : sa violation est comptée par le validateur, ou rend la solution non faisable. L'écart à la meilleure connue se calcule donc toujours sur le coût officiel, jamais sur le nôtre.

```mermaid
sequenceDiagram
    participant S as Source officielle
    participant T as telecharger.py
    participant C as Convertisseur
    participant R as Lanceur du banc
    participant V as Vérificateur du banc
    participant O as Validateur officiel
    participant P as results/public/
    T->>S: télécharge (adresse du manifeste)
    T->>T: SHA-256 = manifeste ? sinon arrêt
    T->>C: fichier officiel
    C->>C: instance.v1 + rapport de couverture
    C->>R: instance (si couverture des contraintes obligatoires complète)
    R->>R: noyau, Timefold 1.35, CP-SAT · limite, graine, 1 fil
    R->>V: solution.v1
    V-->>R: faisable au sens du contrat, C
    R->>C: solution.v1
    C->>O: solution au format officiel
    O-->>R: faisable officiel, coût officiel
    R->>P: run_record public (coût officiel, limite, graine, versions)
```

### 4.1 Les jeux, lus à la source

| | ITC 2019 | XHSTT (format de l'ITC 2011) | ITC 2007, piste 3 (CB-CTT) | Profils de MOT-14 |
|---|---|---|---|---|
| Instances | 6 de test (30 août 2018), puis 10 « early » (15 nov. 2018), 10 « middle » (18 sept. 2019), 10 « late » (8 nov. 2019) | XHSTT-2014 : **25** jeux, 12 pays (17 mars 2014) ; XHSTT-2014A : 9 artificiels ; archive complète : 48 (version du 16 nov. 2022) | **21** (`comp01` à `comp21`), données réelles de départements de l'université d'Udine (Ceschia et al.) ; OptHub en sert **72** pour UD2 (comp, DDS, EA…), téléchargeables sans compte au format `.ectt` | supérieur privé simulé : 3 tailles × 3 tensions |
| Nature | données réelles collectées par UniTime, « less important aspects » retirés | écoles secondaires réelles nommées par pays-école-année (ex. `ES-SS-08`) ; anonymisation non dite | cours anonymes | synthétiques, identifiants numériques |
| Format | XML : `rooms`, `courses` (configurations, sous-parties, classes), `distributions`, `students` ; créneaux de 5 min (288 par jour), jours et semaines en chaînes binaires ; poids dans `optimization`, propres à chaque instance | XML : Times, Resources, Events, Constraints (**16 types**, § 4.2.2) ; coût d'un point = `Weight × CostFunction(écart)`, poids de 0 à 1 000, trois fonctions de coût ; contraintes `Required` → « Infeasibility Value », autres → « Objective Value » | `.ctt` (et `.ectt`, son extension) : cours, salles, cursus, indisponibilités ; coût UD2 (capacité 1, jours minimaux 5, cours isolés 2, stabilité de salle 1, d'après `itc_cost`) | `instance.v1` |
| Validateur officiel | service en ligne du site, **après connexion** ; une API rend `OK`, `NOT-VALID` ou `NOT-SOLUTION` (FAQ W2). Aucun validateur téléchargeable trouvé ; le solveur des organisateurs est public (`cpsolver-itc2019`, LGPL-3.0), sans validateur ni instance | **HSEval 2.15** (Jeffrey Kingston, nov. 2026), en ligne, en http seulement : « No data are stored on this site », limite de 5 min de calcul. Il repose sur **KHE**, « distributed under the GNU General Public License, Version 3 », version 2.15 du 15 nov. 2026, téléchargeable : on peut le compiler et l'exécuter chez nous (ce qu'il contient pour l'évaluation en ligne de commande est à vérifier dans l'archive, étape 1) | `validator.cc` d'Udine (Schaerf, Di Gaspero, v1.0 du 13 mars 2008, cinq formulations, `./validator UD2 comp03.ctt sol.out`), source C++ publiée sur le site de QUB (injoignable d'ici le 5 déc.) ; copie lue dans le dépôt `potassco/teaspoon` (MIT pour ce dépôt, aucune licence propre au fichier). OptHub : « No validator registered for this problem », solutions « not validated » | le vérificateur du banc (contrat § 3) |
| Meilleures connues | site maintenu « to keep track of new solutions » ; solutions déposées rendues publiques ; tableau chargé par le site au navigateur seulement (à lire dans un navigateur, étape 1) | tableau `overview.html` : meilleur coût, borne inférieure et date, par instance ; « cost is feasibility cost dot objective cost » quand la meilleure n'est pas faisable | **OptHub** donne une meilleure solution par instance, importée de l'ancien site d'Udine (« not available anymore »), **non validée**. Deux valeurs y sont **plus basses** que celles de `cbctt.py` (Ceschia et al., tableau 13) : `comp05` 283 au lieu de 284, `comp12` 289 au lieu de 294 ; les 19 autres sont égales. Les bornes inférieures restent celles de Ceschia et al. | meilleur des solveurs mesurés et borne CP-SAT longue (protocole de MOT-14, § 5) |
| Conditions, redistribution | **rien d'écrit** dans le texte du site (extrait de son script, 11 pages) ; instances « downloaded … after registering and logging in » ; « Please use the above citation when referring to the competition » | **rien d'écrit** sur les pages XHSTT ; le pied de page du site renvoie à la clause générale de l'université : « This website is protected by copyright of the University of Twente. The content may therefore not be multiplied, changed and/or made public without prior permission. » | **rien d'écrit** sur OptHub (« © 2026 Intelligent Optimization Lab » en pied de page) ; site de QUB injoignable ; l'article est sous licence de distribution arXiv, qui ne couvre pas les instances | nos données ; le profil de terrain reste hors du dépôt |
| À citer | Müller, Rudová, Müllerová, *Journal of Scheduling* 28(2), 247–267, 2025, DOI 10.1007/s10951-023-00801-w | *Annals of OR* 194(1), 385–397, 2012, DOI 10.1007/s10479-010-0699-9 ; 218(1), 295–301, 2014, DOI 10.1007/s10479-011-1012-2 | Ceschia, Di Gaspero, Schaerf, *EJOR*, 2022, DOI 10.1016/j.ejor.2022.07.011 (arXiv 2201.07525) | — |

Points à relire à l'étape 1 (relecture complémentaire du 5 déc., 15 h) : le tableau des meilleures solutions d'ITC 2019, dans un navigateur ; les pages de règles d'ITC 2007 sur le site de QUB (limite de temps calibrée par machine) ; le retrait de `comp11` et `comp15` dans le tableau de Ceschia et al. (`comp15` identique à `comp03` en UD2), lu par un résumé seulement. Conséquence déjà sûre : la table `KNOWN` de `cbctt.py` est **en retard** sur OptHub ; les meilleures connues se relisent à leur source le jour du gel, jamais dans le code.

La clause de Twente vise le contenu de son site, donc vraisemblablement les fichiers XHSTT qu'il héberge : c'est une raison de plus de lier sans copier (question 4).

**Règle commune** (question 4) : aucune instance publique, brute ou convertie, n'entre dans le dépôt ni dans une archive publiée. Cela respecte aussi la règle « rien de réel dans le dépôt ».

### 4.2 Les convertisseurs vers le contrat du banc

Chaque convertisseur rend une instance `instance.v1` **et** un **rapport de couverture** : pour chaque type de contrainte de l'instance, le nombre d'occurrences **traduites** exactement, **approchées** ou **ignorées**, et pour les souples la part du poids ignoré (borne haute). Règle de publication :

- contrainte **obligatoire** ignorée → instance « non prise en charge », listée avec la raison, pas mesurée ;
- contrainte **souple** approchée ou ignorée → instance mesurée, ligne marquée « objectif partiel, x % du poids non modélisé » ; le validateur officiel compte quand même son coût.

Le contrat n'est pas modifié par MOT-16 ; une extension utile (7ᵉ jour, séance de plus de 2 créneaux, salle indisponible avec calendrier) est **demandée** au coordinateur, propriétaire du contrat.

#### 4.2.1 ITC 2007 (CB-CTT) : presque tout se traduit

| Officiel | Contrat | |
|---|---|---|
| Lectures toutes placées | `c01` | exact |
| Conflits de cursus et d'enseignant | `h03` (un groupe par cursus), `h02` | exact |
| Occupation de salle | `h01` | exact |
| Indisponibilité d'un cours | `h10`, par un enseignant fictif propre au cours (déjà fait) | exact |
| Capacité (souple, 1 par étudiant de trop) | `h04` dure, effectif écrêté à la plus grande salle (déjà fait) | **approché**, plus strict que l'officiel |
| Jours minimaux (5) | `s02`, poids 5 (question 13) | approché |
| Cours isolés (2) | `s04` (trous dans la journée) | approché |
| Stabilité de salle (1) | aucun équivalent (`s09` dit autre chose) | ignoré |

Neuf : l'écriture de la solution au format officiel, et la confrontation d'`itc_cost` au validateur officiel (0 écart exigé sur toutes les solutions de l'étape 2).

#### 4.2.2 XHSTT : une partie des instances

| Officiel | Contrat | |
|---|---|---|
| Times (sans minutes) | créneaux de 60 min fictifs, `rang` dans la journée ; plus de 6 jours : non pris en charge | approché |
| Event de durée 1 ou 2 | leçon, `longueur` 1 ou 2 | exact |
| Event de durée > 2, ou SplitEvents / DistributeSplitEvents | découpe fixée par le convertisseur | le choix de découpe est perdu (approché) ; une découpe obligatoire impossible : non pris en charge |
| Ressource préaffectée (enseignant, classe, salle) | `enseignants`, `groupes`, salle par un jeton `equipementsRequis` propre à la salle | exact |
| AssignResource / PreferResources sur une salle | jeton d'équipement par groupe de ressources | exact |
| AssignResource sur un **enseignant** à choisir | Planner ne choisit pas l'enseignant | ignoré → obligatoire : non pris en charge |
| AssignTime (chaque event reçoit une heure) | `c01` | exact |
| AvoidClashes | `h01` à `h03` | exact |
| AvoidUnavailableTimes | `h10` (enseignant), enseignant fictif (classe), `d_plage` sur la salle | exact |
| PreferTimes | `d_plage`, `DUR` ou `SOUPLE` × poids | exact pour une leçon de 1 créneau ; approché pour une double (XHSTT juge le début, `d_plage` les créneaux occupés), sauf l'interdiction d'une double à cheval sur une pause, dite par `suivantId` ; coût linéaire seulement |
| LinkEvents | `d_ensemble` `EN_MEME_TEMPS` | exact |
| SpreadEvents | `d_repartition` ou `s02` | approché |
| LimitIdleTimes | `s04` (classes) ; rien pour les enseignants | approché |
| LimitBusyTimes, LimitWorkload | `h11`, `d_plafond` | approché |
| ClusterBusyTimes, OrderEvents, AvoidSplitAssignments | aucun équivalent | ignoré |
| Fonctions de coût quadratique ou en marche | seul le linéaire existe | approché |

Le tableau couvre les **16 types** de la spécification de HSEval 2.15 (lue le 5 déc., 15 h). Les poids XHSTT (0 à 1 000) tiennent dans `poidsDesRegles` (0 à 1 000).

Les adaptateurs CP-SAT et MILP refusent les contraintes déclarées (`d_plage`, `d_plafond`, `d_ensemble`), dont la conversion a besoin quand aucune règle native n'est exacte : sans extension de ces adaptateurs, ils sont publiés « refusé » sur ces instances (question 14). Détail de la conversion : `mot-16a-conversion-xhstt.md` (branche `feat/mot-16a-jeux-publics`).

#### 4.2.3 ITC 2019 : très peu, aujourd'hui

| Officiel | Contrat | |
|---|---|---|
| Créneaux de 5 min, débuts quelconques | créneaux libres (`debut`, `fin` en minutes ; le chevauchement se juge sur les minutes) | exact |
| 7 jours | `jour` de 1 à 6 | non pris en charge si le 7ᵉ jour sert |
| Semaines (`weeks`) | `calendrier`, `lecons[].semaines` (v1.3) | exact |
| Une classe = plusieurs rencontres à la même heure, dans la même salle | aucun lien « même début, jours différents » | **non pris en charge** |
| Temps et salles permis par classe, avec pénalité | temps : régime par durée et enseignant fictif propre à la classe, `INDISPONIBLE` hors de ses options (`h08`, `h10`, compatible avec le calendrier) ; salles : un jeton d'équipement par ensemble de salles ; pénalités ignorées et notées (E4-2, E4-3, plan court de l'étape 4) | domaine exact ; pénalités ignorées |
| Salle indisponible (avec semaines) | leçon fictive épinglée par bloc et par jour, salle et semaines du bloc, pour les seuls blocs qui touchent une option d'une classe de la salle (E4-4, E4-13) | exact |
| Trajets entre salles | un campus par salle, `trajets` par paire (E4-8) | exact si l'inégalité triangulaire tient ; sinon, avec un `SameAttendees` obligatoire, **non pris en charge** |
| Répartition des étudiants dans les classes | absente : Planner raisonne par groupe | **non pris en charge** |
| Distributions : SameAttendees, NotOverlap | ressource commune fictive | exact |
| DifferentDays, SameDays, Precedence, MaxDays… et les 19 types | quelques-uns approchés, la plupart sans équivalent | presque tout ignoré |

Conséquence attendue : **peu ou pas d'instance d'ITC 2019 mesurable** sans étendre le modèle. Le rapport de couverture le dira chiffres en main ; la suite est la question 2.

#### 4.2.4 Profils de MOT-14

Déjà au contrat : aucune conversion. Neuf : de nouvelles graines (2 000 à 2 004), un contrôle de neutralité avant publication (question 10).

### 4.3 Le protocole, sur le modèle d'Hexaly, en plus strict

Ce que publie Hexaly (lu le 5 déc.) : limite d'une minute, paramètres par défaut, processeur et mémoire, versions, écart moyen à la meilleure connue. Ce qu'il ne publie pas : nombre de passages ou de graines, médiane, temps du premier planning faisable ; une page compare 10 min chez lui à 6 h sur une autre machine chez les autres. Nous faisons au moins ce qu'il fait, et ce qu'il ne fait pas.

1. **Avant de mesurer**, un commit fige : limites (question 6), graines, liste des instances avec SHA-256, meilleures connues avec source et date, versions, paramètres. Rien ne se change après sans entrée datée au journal du protocole.
2. **Une seule configuration** par solveur pour toutes les instances, comme la règle 7 d'ITC 2019 : aucun réglage par instance.
3. **Matériel et logiciels publiés** : modèle de processeur, cœurs, mémoire, système, Docker, JVM, Python ; commit du noyau, Timefold 1.35.0, OR-Tools 9.15 ; empreinte de chaque image Docker ; instance témoin et son CV.
4. **Temps imposé de l'extérieur** (contrat § 6), 1 fil (question 8), une mesure à la fois. Le tableau principal à un fil désavantage CP-SAT, fait pour plusieurs fils : l'annexe à deux fils est là pour qu'on ne puisse pas dire cet écart caché.
5. **Graines** : 2 000 et plus, jamais utilisées pour régler un solveur ; la liste est au protocole.
6. **Indicateurs** par instance, solveur et limite :
   - faisable ou non **selon le validateur officiel**, et combien de passages sur n ;
   - coût officiel : médiane, premier et troisième quartiles, minimum et maximum ;
   - écart à la meilleure connue (question 9), sur la médiane ;
   - temps du premier planning faisable : médiane ; mesuré par le vérificateur du banc et marqué comme tel (le validateur officiel ne juge que la solution finale) ;
   - refus ou plantage, avec la raison.
7. **Synthèse** par jeu et par limite : instances où chaque solveur est le meilleur, nombre d'instances faisables, profils de Dolan et Moré, Wilcoxon apparié contre chaque adversaire avec correction de Holm. Aucune moyenne entre jeux.
8. **Adversaires** : la meilleure connue (colonne à part : « temps et machine quelconques », jamais présentée comme mesurée par nous) ; Timefold 1.35 (notre repli, même modèle) ; OR-Tools CP-SAT (modèle du banc). Les deux adversaires optimisent comme nous l'objectif traduit, pas l'objectif officiel : c'est écrit sous chaque tableau. Les logiciels du commerce et l'essai de Prime Timetable (P-95, données fictives) restent hors du benchmark public.

**Estimation** (question 6), au pire, avec ITC 2007 (21), XHSTT-2014 (25 au plus) et les profils (18), sans ITC 2019 : 64 instances × 3 solveurs × (5 × 60 s + 3 × 300 s) ≈ 64 h ; plus 8 × 3 × 3 × 1 800 s ≈ 36 h ; soit **environ 100 h** de calcul séquentiel, à confirmer par `python -m bench.runner <campagne> --estimate`.

### 4.4 Ce qui est publié

Dans `results/public/<campagne>/` (question 12) :

- `protocole.md` : le texte figé et son commit ;
- `manifeste.json` : instances (nom, jeu, adresse officielle, SHA-256), meilleures connues (valeur, source, date) ;
- `machine.json` : matériel, système, versions, empreintes d'images ;
- `runs.jsonl` : un `run_record` par passage, coût officiel compris, **sans exception** ;
- `couverture.json` : le rapport de couverture de chaque instance, mesurée ou non ;
- `synthese.json` et `synthese.md` : les tableaux, chaque chiffre avec sa limite de temps ;
- archive de version : les solutions au format officiel de chaque passage ;
- le kit : scripts de téléchargement, conversion, validation et relance des adversaires (licence : question 11).

Règles d'écriture, reprises par VIT-28 : aucun « le plus rapide », « le meilleur » ou superlatif sans le chiffre, la limite et le jeu à côté ; les instances non prises en charge apparaissent dans le même tableau que les autres ; les défaites sont dans le tableau de synthèse, pas en annexe. Contester un résultat : adresse de contact et règle de correction publiées avec la page (politique « règles de publication du benchmark », MOT-15 § 6).

### 4.5 Le lien avec la note sur 10 de MOT-14

| | Repris de MOT-14 | Neuf dans MOT-16 |
|---|---|---|
| Format et juge interne | contrat v1.4, vérificateur, `solution.v1` | retour au format officiel, validateurs officiels |
| Solveurs | adaptateurs Timefold et CP-SAT, noyau | aucun |
| Mesure | lanceur, temps imposé, journal en ajout seul, instance témoin | campagne `public`, coût officiel dans le `run_record` |
| Statistiques | quantiles, bootstrap, Wilcoxon, Holm, profils | écart à la meilleure connue publiée |
| Instances | `cbctt.py`, générateur du supérieur privé | lecteurs XHSTT et ITC 2019, manifeste, téléchargement tracé, rapport de couverture |
| But | une note interne par contexte, pour décider | des tableaux publics, pour qu'on nous croie |

Ordre (MOT-15 § 7, décision du chef) : la note sur 10 d'abord ; MOT-16 ne publie rien avant. Les paires d'ITC 2007 restent scellées jusqu'au verdict de MOT-14 (question 5). La note sur 10 n'est **pas** publiée dans le benchmark : ses instances de verdict et ses critères (réoptimisation, robustesse) n'ont pas de pendant public.

## 5. Fichiers créés ou modifiés

Aucun en MOT-16a tant que le plan n'est pas validé. Ensuite, sur la branche de code (question 15) :

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `bench/public/manifeste.json` | créé | instances, adresses, SHA-256, meilleures connues ; aucune donnée d'instance | — |
| `bench/public/telecharger.py` | créé | télécharge, vérifie l'empreinte, range hors du dépôt | 120 lignes |
| `bench/public/couverture.py` | créé | format commun du rapport de couverture | 120 |
| `bench/public/cbctt.py` | modifié | poids alignés, écriture de la solution officielle | 150 |
| `bench/public/xhstt.py`, `xhstt_retour.py` | créés | lecture, conversion, retour au format XHSTT | 250 chacun |
| `bench/public/itc2019_lecture.py`, `itc2019.py` | créés (étape 4a) | lecture du XML ; table de règles et rapport de couverture (plan court `mot-16a-couverture-itc2019.md`) | 150 et 200 |
| `bench/public/itc2019_conversion.py`, `itc2019_retour.py` | créés (étape 4b, si une instance est mesurable, E4-10) | conversion des seules instances couvertes, retour au format officiel | par un ajout au plan court |
| `bench/public/validateurs.py` | créé | appel des validateurs officiels (programme local ou service), lecture de leur verdict | 200 |
| `bench/public/tests/` | créés | aller-retour, couverture, confrontation au validateur | — |
| `bench/runner/public.py` | créé | campagne `public`, estimation de durée | 200 |
| `docs/BENCHMARK_PUBLIC.md` | créé | protocole, figé en un commit à part | — |
| `results/public/` | créé (MOT-16b) | fichiers du § 4.4 | — |

## 6. Données et migration

Aucune table, aucune migration. Les instances publiques et leurs conversions restent hors du dépôt (`..\travaux-planner\instances-publiques\`), avec leur empreinte dans le manifeste.

## 7. Sécurité, isolation et exigences produit

- **Rien de réel** : pas d'instance publique dans le dépôt ; pas de profil de terrain ; pas d'adresse ni de nom d'établissement ; aucune adresse électronique de responsable de jeu écrite dans le dépôt.
- **Compte et jeton d'ITC 2019** (question 3) : créés par le chef, gardés hors du dépôt, jamais dans un journal ni un `run_record`.
- **Envois à l'extérieur** : nos solutions partent vers le validateur d'ITC 2019, et vers HSEval s'il est en ligne ; ce sont des solutions d'instances publiques, sans donnée de Planner. Aucun dépôt au classement d'ITC 2019 sans accord du chef.
- **Serveur** : les commandes du serveur sont lancées par le chef seul (`SERVER_PROFILE.md`, règles 1 à 4).
- Canaux d'isolation I-1 à I-16, droits par rôle : sans objet, aucun écran ni aucune donnée d'école.

## 7 bis. Ce que disent les études

Public servi d'abord : le **supérieur** (ITC 2019, ITC 2007, profils du supérieur privé) ; XHSTT garde la mesure du secondaire neutre pour la suite.

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| M15, N4 (promesses sans preuve, superlatifs) | 14-reprendre-et-depasser | appliquée | aucun superlatif sans chiffre, limite et jeu ; la page VIT-28 passera le test de garde des superlatifs |
| Superlatifs et notes de comparateurs invérifiables | 14, § 5 | appliquée | tout chiffre publié est refaisable avec le kit |
| P-91 (écart au meilleur possible) | 16-planificateurs, § 6 | appliquée | l'écart à la meilleure connue est l'indicateur central |
| P-92 (pages franches sur les limites) | 16 | appliquée | instances non prises en charge publiées, avec la raison |
| P-95 (essai de Prime Timetable) | 16 | écartée ici | logiciel du commerce : hors du benchmark public (MOT-15 § 5) |
| Méthode d'Hexaly | MOT-15 § 2 | appliquée et renforcée | graines, médiane, dispersion, premier planning faisable, mêmes machine et durée pour tous |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Élève sans appareil** | sans objet : MOT-16 ne sert ni élève ni école ; il produit des fichiers de mesure | — |
| **B. Connexion lente ou coupée** | sans objet pour les mesures (faites sur le serveur) ; le poids de la page publique relève de VIT-28 (EP-19) | — |
| **C. Ordinateur et projecteur, ou rien** | sans objet : aucun écran | — |

## 8. Tests

- **Aller-retour** : pour chaque jeu, une solution officielle connue (exemple du format, ou solution publiée) lue, convertie, reconvertie : même fichier au sens du validateur.
- **Confrontation au validateur officiel** : coût calculé par nous (`itc_cost` et ses pendants) contre coût officiel, sur toutes les solutions de l'étape ; **0 écart** exigé, sinon le jeu ne sort pas.
- **Couverture** : une instance construite avec une contrainte obligatoire non traduisible est classée « non prise en charge », jamais mesurée.
- **Empreinte** : un fichier téléchargé dont le SHA-256 diffère du manifeste arrête le script.
- **Aucune fuite** : un test vérifie qu'aucun fichier d'instance publique ni aucune instance convertie n'est suivi par git.
- Tests existants du banc : inchangés et verts.

## 9. Étapes de livraison

Toutes de taille M au plus. Les étapes 1 à 4 sont MOT-16a ; 5 et 6 sont MOT-16b.

| Étape | Contenu | Taille | Attend |
|---|---|---|---|
| 0 | Ce plan, commité seul ; réponses aux questions | S | visa du chef |
| 1 | Manifeste, téléchargement tracé, relecture des sources injoignables, validateurs officiels trouvés et essayés à la main, brouillons des messages aux responsables des jeux (envoyés par le chef) | M | questions 3, 4, 15, 17 |
| 2 | ITC 2007 : poids alignés, retour au format officiel, confrontation au validateur ; mesures internes sur les **impaires** seulement, sur le poste, hors serveur | M | étape 1 ; intégration du noyau (E2) |
| 3 | XHSTT : lecteur, rapport de couverture des 25 instances, conversion des couvertes, retour au format, HSEval | M | étape 1 ; question 16 |
| 4 | ITC 2019 : lecteur et rapport de couverture des 36 instances ; conversion et aller-retour des seules couvertes | M | étape 1 ; questions 2, 3 |
| 5 | Protocole figé (commit à part), liste des instances, `--estimate`, pilote sur 3 instances | S | note sur 10 de MOT-14 ; questions 5 à 10, 14 |
| 6 | Campagne sur le serveur (lancée par le chef), synthèse, fichiers publiés, archive de version | M | étape 5 ; questions 7, 11, 12 |

Puis VIT-28 reprend `synthese.md` pour la page (MOT-15 § 7, étape 4).

## 10. Risques et retour arrière

| Risque | Effet | Parade |
|---|---|---|
| Presque aucune instance d'ITC 2019 couverte | le jeu « notre premier marché » est vide | le dire tel quel (question 2) ; mettre en avant ITC 2007 et nos profils, comme le chef l'a validé |
| Validateur officiel introuvable ou hors service | jeu non jugé officiellement | publié « non validé officiellement », hors verdict (question 17) |
| Responsables d'un jeu opposés à la redistribution | rien ne change : nous ne redistribuons pas | manifeste et script seulement |
| Résultats loin des meilleures connues | image défavorable | décision du chef : publier, avec la limite et le contexte (meilleures connues sans limite de temps) |
| Machine partagée bruitée | temps non comparables | instance témoin ; période « machine bruitée » signalée et rejouée |
| Notre coût diffère du coût officiel | chiffres faux | 0 écart exigé avant publication (§ 8) |

Retour arrière : MOT-16 n'ajoute que des fichiers sous `bench/public/`, `bench/runner/public.py`, `docs/` et `results/public/` ; les retirer ne touche ni le solveur ni le banc de MOT-14.

## 11. Hors périmètre

- Étendre le modèle de Planner à ITC 2019 (répartition des étudiants, motifs de rencontres) : choix de produit à part (question 2).
- Mesurer les logiciels du commerce, Prime Timetable compris.
- Déposer des solutions au classement d'ITC 2019 ou d'XHSTT.
- La page VIT-28 et l'API MOT-15.
- Toute mesure sur le serveur avant le visa de ce plan.

## Sources (lues le 5 décembre 2026)

- ITC 2019 : [site](https://www.itc2019.org/) — rendu par script ; texte lu dans `https://www.itc2019.org/js/app/bundle.js` (pages accueil, format, règles, FAQ, instances test, early, middle, late) ; [cpsolver-itc2019](https://github.com/tomas-muller/cpsolver-itc2019) (README, arborescence, licence LGPL-3.0) ; [article](https://doi.org/10.1007/s10951-023-00801-w) (référence seule).
- XHSTT : [accueil](https://www.utwente.nl/en/eemcs/dmmp/hstt/), [archives](https://www.utwente.nl/en/eemcs/dmmp/hstt/archives/), [tutoriel](https://www.utwente.nl/en/eemcs/dmmp/hstt/tutorial), [dépôt de solutions](https://www.utwente.nl/en/eemcs/dmmp/hstt/submittingsolutions.html), [FAQ](https://www.utwente.nl/en/eemcs/dmmp/hstt/faq/), [ITC 2011](https://www.utwente.nl/en/eemcs/dmmp/hstt/itc2011/), [XHSTT-2014, tableau](https://www.utwente.nl/en/eemcs/dmmp/hstt/archives/XHSTT-2014/overview.html), [clause de l'université](https://www.utwente.nl/en/about-our-website/disclaimer/) ; en http seulement (https refusé) : [KHE](http://jeffreykingston.id.au/khe/), [HSEval](http://jeffreykingston.id.au/cgi-bin/hseval.cgi), [spécification](http://jeffreykingston.id.au/cgi-bin/hseval.cgi?op=spec) et [contraintes](http://jeffreykingston.id.au/cgi-bin/hseval.cgi?op=spec&part=constraints).
- ITC 2007 : [arXiv 2201.07525](https://arxiv.org/abs/2201.07525) (page et version HTML) ; [licence arXiv](http://arxiv.org/licenses/nonexclusive-distrib/1.0/) ; [OptHub, CB-CTT UD2](https://opthub.uniud.it/problems/timetabling/edutt/ctt/cb-ctt-ud2) (72 instances, meilleures solutions) et [page de comp05](https://opthub.uniud.it/problems/timetabling/edutt/ctt/cb-ctt-ud2/instances/comp05) ; [`validator.cc`, copie de potassco/teaspoon](https://github.com/potassco/teaspoon) (en-tête lu ; dépôt sous MIT). Injoignables : `www.cs.qub.ac.uk/itc2007/` et `www.eeecs.qub.ac.uk/itc2007/` (où se trouve l'original de `validator.cc`, d'après l'index du moteur de recherche).
- Hexaly : [benchmarks](https://www.hexaly.com/benchmarks) et trois comparaisons (FJSP contre Gurobi ; JSSP contre CP Optimizer, OR-Tools, Gurobi, Cplex ; CVRPTW contre Gurobi et OR-Tools).
- Dépôt : `origin/etude/mot-14-banc-solveur` (contrat v1.4, `docs/PROTOCOL.md`, `docs/PROTOCOL-EXTENSION.md`, `docs/SERVER_PROFILE.md`, `docs/ASSUMPTIONS.md`, `bench/public/cbctt.py`, `bench/requirements.lock`, `solver/pom.xml`).
