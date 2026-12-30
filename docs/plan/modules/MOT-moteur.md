# MOT · Moteur de planification

**Partie du module [Planification](EDT-emploi-du-temps.md) (code EDT) depuis le 4 déc.** (décision du chef : le solveur appartient à Planification). Ce fichier reste à part ; les fonctions MOT-xx gardent leur numéro, et une fonction nouvelle du moteur prend `EDT-`.

**Objet** : un **moteur central, configurable par profil pédagogique** (primaire, collège, lycée, formation, université). Ce n'est jamais un générateur par type d'école (décision du 3 novembre). Le module couvre :
- le solveur ;
- le catalogue des paramètres et les profils ;
- les valeurs datées ;
- la validation avant le calcul ;
- les performances.

**Hors de ce fichier** : l'affichage et la gestion des séances, la publication, les examens saisis, les Enseignements ([EDT](EDT-emploi-du-temps.md)) ; les salles, campus et trajets que le calcul lit ([RES](RES-ressources.md)).

**Tables possédées** : `ParametrePlanning`, `VersionParametres`, `ValeurParametre`, `ContrainteDeclaree` (MOT-13, migration 0080), `GenerationSession`, `PlanningSnapshot`.

## Ce qui existe

- **Solveur** : `solver/`, en Java 21, Spring Boot 4.1.2 et cœur de **Timefold 1.35.0** sans le starter (MOT-12, `ConfigurationSolveur.java`), limité à 1 Go et à 2 calculs simultanés. Depuis MOT-13b (#182) : score `HardMediumSoftScore` ; 12 règles dures (`ContraintesEmploiDuTemps`), 9 souples du profil (`PreferencesEmploiDuTemps`, poids reçus de Planner par `ConstraintWeightOverrides`), 12 règles des contraintes déclarées (`ContraintesDeclarees`, calculs dans `CalculsDeclares`) ; contrôleur découpé (`ProblemeRecu`, `AnalyseDesRegles`) ; 15 classes de test. Côté serveur : `backend/services/generation/timefold/*`, `generationAutomatiqueRoutes`, et la page `gestion/GenerationAutomatique`. Il compte 7 classes de test.
- **Noyau autonome, MOT-14 (E2)**. La branche `feat/mot-14-noyau-produit` rassemble les sources Java du noyau dans `solver/src/main/java/ma/hestim/solver/noyau/`. Le service utilise Timefold. Le raccordement du noyau est prévu à l’étape E4.
- **Traduction hebdomadaire, MOT-14 (E3)**. `solver/…/moteur/Traduction.java` produit en mémoire les données N1 au profil complet et les tables d’identifiants des leçons, créneaux et salles. Des références de l’exporteur du banc vérifient la concordance. Le calendrier daté reste hors du format reçu par le service à cette étape.
- **Choix du moteur dans le solveur, MOT-14 (E4)**. Sur `feat/mot-14-moteur`, le réglage `SOLVER_MOTEUR` permet de choisir `noyau` et garde `timefold` par défaut. Les deux moteurs passent par les mêmes routes et la même limite de calculs. Timefold relit les affectations du noyau. L’état signale les fautes des épinglées, les leçons non placées et, le cas échéant, le relais Timefold. La recette de l’image et les parcours Node suivent sur E4 et E5.
- **Rapport de génération, MOT-14 (E5)**. Sur `feat/mot-14-node`, `config.moteur` identifie toujours les sessions automatiques, et `config.calcul` enregistre le moteur demandé, celui qui a calculé et le motif du relais éventuel. Le rapport affiche cette provenance, les conflits déjà présents et les séances manquantes de la semaine type. Le déploiement conserve le brouillon avant publication. La recette avec les deux moteurs reste à passer.
- **Catalogue** : 498 paramètres et 5 profils, dans `backend/services/moteur/catalogue/` (JSON, qui font foi). Les pages lisibles sont générées par `node scripts/catalogue-moteur-doc.mjs` dans [conception/moteur-planification/catalogue](../../conception/moteur-planification/catalogue/README.md).
- **Vacataire disponible sur une partie de la période** (`fix/edt-vacataire-partiel`, `services/generation/timefold/vacataires.js`) : un créneau sans assez de dates pour donner toutes les heures est fermé si ses autres créneaux suffisent ; sinon il reste ouvert et le manque est annoncé dans « Préparer le semestre » (étape des disponibilités), puis dans « À corriger » du rapport.
- **Vœux datés des enseignants** (`fix/edt-voeu-date`, `services/generation/timefold/voeux.js`) : la semaine type se répète sur toute la période, donc un vœu « à éviter » ou « préféré » n'y compte que s'il couvre au moins la moitié de la période. Les vœux trop courts sont comptés dans « À corriger » du rapport.
- **MP-1** (fusionnée le 7 novembre) : valeurs versionnées et datées (migration 0061), routes `/api/moteur`. **La génération en lit les poids des 9 règles souples du profil**, à la portée de l'école (MOT-13b) : un poids plus fin est refusé à l'enregistrement (`portee_non_tenue`, réponse 20), de même qu'une activation plus fine des six règles qu'une école règle (réponses 23 à 25 ; les vœux des enseignants restent permis) ; le reste attend MOT-10. **Depuis ADM-02a** (`feat/adm-02-configuration`), les anciens paramètres de planification (plafonds par jour d'un groupe et d'un enseignant, trajet entre campus, capacité d'examen, surveillants, durée de séance) se lisent aussi dans MP-1, à la portée de l'école (`services/planning/referentiel.js` → `valeurs/valeursDeLEcole.js`) : la table `ParametrePlanning` n'est plus lue, et son ancienne route d'écriture répond 410. La migration 0088 reprend dans MP-1 les valeurs que l'ancienne page a changées après la copie de la 0061. Les deux réglages d'examen sont réglables pour toute l'école (niveaux « GPI », réponse 18 d'ADM-02).
- **Contraintes déclarées, MOT-13a** (branche `feat/mot-13-contraintes`, 15 novembre) :
  - six modèles dans `backend/services/moteur/contraintes/` ;
  - table `ContrainteDeclaree` (migration 0080), portée par les versions de MP-1 ;
  - routes `/api/moteur/gabarits`, `/contraintes`, `/contraintes/profil`, `/contraintes/verifier` ;
  - le contrôle de place arrête la génération quand des plages interdites ne laissent pas assez de créneaux.

  **MOT-13b** (#182, fusionnée le 15 nov.) : la génération compile les contraintes en vigueur (`compilation.js`) et envoie les poids des règles du profil résolus à la portée de l'école (`poidsDuSolveur.js`) ; le solveur les tient (`tenu: true`) ; le rapport de chaque génération porte le bilan de chaque contrainte (`bilan.js`, `rapport.contraintes`), concordant avec le solveur sur un fichier commun. La pause du vendredi et le samedi après-midi sont des contraintes déclarées (migration 0081) ; la saisie manuelle lit les plages déclarées (`plagesDeLaSeance.js`). Collège fictif : `backend/tests/fixtures/collegeFictif.js`, `scripts/college-fictif.mjs`.
  **MOT-13c** (avec ADM-02c, `feat/adm-02c-regles`) : l'écran « Règles de génération » de la page « Configuration » (voir le module ADM). Le serveur y gagne des champs en lecture : `modifiable` dans la liste du profil, `matieres` et `par_disponibilites` sur chaque manque de place, `choix` dans le détail d'une version pour les lignes de règle souple à la portée de l'école ; aucune route nouvelle.
- **Limites du modèle actuel** ([ecarts-du-solveur.md](../../conception/moteur-planification/ecarts-du-solveur.md)) :
  - F-1 : une seule semaine type ;
  - F-2 : enseignant imposé avant le calcul ;
  - F-3 : une séance couvre 1 ou 2 créneaux ;
  - F-4 : au plus 6 séances par semaine ;
  - F-5 : conflits calculés par hiérarchie de groupes, **pas par élève** ;
  - F-6 : les groupes sont donnés ;
  - F-7 : une séance ne mobilise que des enseignants et une salle ;
  - F-8 : les examens sont hors du calcul.

- **Comptages avant la génération, MOT-14** (`feat/mot-14-comptages`, 3 décembre) : `generation/timefold/comptages.js` ajoute au rapport, **sans bloquer**, ce que la semaine type ne peut pas contenir à coup sûr (séance sans salle ou sans créneau, famille de salles, enseignant, groupe surchargés) ; [plan](../../conception/moteur-planification/mot-14-comptages.md). OR-Tools reste hors du produit (chef, 3 déc.).
  Extension (`feat/mot-14-comptages-fins`) : `comptagesFins.js` (salles aux heures des enseignants, plafond de la journée, séances doubles) ; [plan](../../conception/moteur-planification/mot-14-comptages-fins.md). Trajets et conflits croisés : non vus.
- **Marge de capacité des salles, MOT-14** (`feat/mot-14-marge-deploiement`, étape 3, 4 décembre) : migration additive 0100, barèmes MP-1 par type de salle et contrôle commun côté Node. Une séance créée dans la marge est signalée dans le rapport avec le nombre de places de trop et le pourcentage. La transmission à Timefold et les comptages sont l'étape 4. [Plan](../../conception/moteur-planification/mot-14-marge-deploiement.md).
  Activation (`feat/mot-14-marge-activation`, étape 5, 4 décembre, pas encore fusionnée) : le booléen daté `SAL.CAPACITE.MARGE_ACTIVE` reste faux tant que l'école ne l'applique pas, avec la case au passage à actif. Le plafond `capacite_max` s'applique aux séances, aux réservations et aux examens, et ne se force pas. Pas de migration. Le parcours Playwright reste au coordinateur. [Plan](../../conception/moteur-planification/mot-14-marge-activation.md).
- **Optimisation du noyau, MOT-14** (24 décembre) : volet clos. P1 (portefeuille de graines), P2 (index par position) et P3 (LNS par fenêtres) ont été mesurées et ne sont pas retenues. Le noyau reste tel quel (`SOLVER_RECHERCHES=1`, pas de `SOLVER_LNS`). Les PR #609, #618 et #622 restent en brouillon, comme trace. [Étude](../../conception/moteur-planification/mot-14-optimisation-noyau.md), [bilan](../../conception/moteur-planification/mot-14-optimisation-bilan.md). MOT-14 est en pause (chef, 24 déc.).
- **MOT-02** (branche `etude/mot-02-mesure-solveur`, 15 novembre) : [banc local](../../../scripts/mesures/mot-02/README.md), jeu supérieur simplifié versionné de 20 000 étudiants (4 800 leçons), témoin faisable séparé, contrôles de complétude et compteurs cgroup. Plan validé par le coordinateur, 18 tests verts. Six passages avant/après MOT-12 de 600 s : tous incomplets. Le [complément du 21 novembre](../../conception/moteur-planification/mot-02-mesure-solveur.md#supérieur-21-novembre) a été validé et mesuré sur deux tailles. Les douze passages sont faisables. À 960 étudiants, la médiane souple passe de +5 à 0. [Mesures et limites](../../conception/moteur-planification/mesures.md).

## Fonctions

| ID | Fonction | Ancien nom | Étape | Taille | Dépend de | État |
|---|---|---|---|---|---|---|
| MOT-01 | Valeurs du moteur datées et résolues (profil, école, niveau) ; répondre à la relecture du contrat (Q-04) avant les écrans | MP-1 | 1 | M | — | fait (serveur) ; écrans avec ADM-02 |
| MOT-02 | Mesurer le solveur sur un **jeu du supérieur** (plusieurs campus, CM, TD, TP, vacataires), puis sur 20 000 étudiants ; la mesure du collège de 600 élèves (EP-10) passe à l'étape 5 (décision du chef du 21 nov.) | ME-14a | 1 | M | — | fait pour le supérieur (#239, fusionnée le 21 nov.) : jeux de 480 et 960 étudiants, [mesures](../../conception/moteur-planification/mesures.md), alerte de qualité sur les règles souples transmise à MOT-04 ; 20 000 étudiants avec MOT-10 ; collège à l'étape 5 |
| MOT-03 | Validation avant le calcul : toutes les règles `requiert`, `borne` et `exclut` du catalogue, avec un message qui dit quoi faire (EP-4) | MP-2 | 3 | M | MOT-01 | fait (#183, fusionnée le 18 nov.) |
| MOT-04 | **Sortie de Timefold** (chef, 22 déc. 2026) : le recomptage du noyau remplace le contrôle de Timefold, avec une preuve de parité sur tout le banc ; l'analyse des règles est calculée par le noyau ; Timefold reste en relais jusqu'à 4 semaines sans aucun relais en production, puis sort du `pom.xml`. Jusque-là, Timefold 1.35, sans 2.x. Remplace « modèle neutre, essai contre CP-SAT, décision sur la fin de Timefold 1.x » (Q-05) | MP-3, MP-4 | 3 | L | MOT-02, MOT-14 (noyau en production) | à faire ; plan de conception au visa du chef |
| MOT-05 | Profils et nomenclatures lus dans la base (cycle, niveau, classe, demi-groupe, groupe transversal de langue ou d'option), à la place de `config/referentiel.js` (importé par 28 fichiers). Version réduite à l'étape 2, complète à l'étape 3 | ME-2a, F-04 | 2 | M + L | VSC-01, Q-08 | à faire |
| MOT-06 | Collège : conflits **par élève** (F-5), groupes transversaux de langue et d'option, demi-groupes, salles spécialisées. Le calcul lit les appartenances de VSC-07 ; le collège fictif suffit pour la mesure | MP-6, F-11 | 5 | XL | MOT-03, MOT-05 | à faire |
| MOT-07 | Lycée : options, plus de 2 créneaux par séance (F-3), semaines A et B (F-1). Le primaire et la maternelle selon Q-07 | MP-6 | 5 | L | MOT-06 | à faire |
| MOT-08 | File simple des calculs : une école attend son tour sans bloquer les autres | A-3 de la revue | 2 | M | PLA-01 | à faire |
| MOT-09 | Remplaçant proposé automatiquement en cas d'absence d'un enseignant : libre sur le créneau, capable de la matière ; l'administration valide en un geste ; les enseignants sont prévenus par COM | F-11 (2e partie) | 6 | M | MOT-06, COM-01 | à faire |
| MOT-10 | Grande échelle : solveur réglable, file par école, 20 000 étudiants en moins de 30 min ; poids et plages lus depuis les valeurs | ME-14, MP-5 | 7 | L | MOT-04 | à faire |
| MOT-11 | Règles nouvelles, famille par famille (examens dans le calcul F-8, ressources F-7, etc.), chacune avec ses données et son test | MP-7 | 7 | M par famille | MOT-10 | à faire |
| MOT-12 | Montée du solveur : Spring Boot 3.3.5 vers 4.1, Timefold 1.15 vers 1.35 (cœur, sans le starter), Java 21 inchangé (décisions des 13 et 15 novembre), avant MOT-04 ([conception](../../conception/moteur-planification/mot-12-montee-solveur.md)) | — | 1 | M | — | fait (#181, fusionnée le 15 nov.) |
| MOT-13 | **Contraintes déclarées par l'école** : l'école ne règle pas les 498 paramètres, elle déclare ses contraintes à partir de six modèles ; liste « Déjà pris en compte » du profil ; contrôle de place avant le calcul. Étapes : 13a serveur, 13b solveur et bilan, 13c écran ([conception](../../conception/moteur-planification/mot-13-contraintes-declarees.md)) | — | 3 | M + L + M | 13b : MOT-12 ; 13c : ADM-02 | 13a fusionnée (#178, 15 nov.) ; 13b fusionnée (#182, 15 nov., [complément](../../conception/moteur-planification/mot-13b-solveur.md)) ; refus de l'activation fine fusionné (#238, 21 nov., [plan court](../../conception/moteur-planification/mot-13-coupure-fine.md)) ; reste 13c, avec ADM-02 ; **reste de 13c** (modifier, contraintes à venir, effets, autres modèles) : [plan à valider](../../conception/moteur-planification/mot-13c-contraintes-ecran.md) (`etude/mot-13c-contraintes`, 7 déc.) |

## Critères de « terminé »

- **MOT-02** :
  - le jeu de démonstration est versionné ;
  - le temps, la mémoire et la qualité (règles dures violées) sont notés dans `docs/conception/moteur-planification/mesures.md` ;
  - le rapport rend un verdict sur le jeu du supérieur. Le collège de 600 élèves et son verdict EP-10 passent à l’étape du scolaire ;
  - la qualité des règles souples est comparée à celle d'avant MOT-13b, sur plusieurs passages et plusieurs tailles, et la cause d'un écart est cherchée (score à trois niveaux) : réponse 22 du [complément 13b](../../conception/moteur-planification/mot-13b-solveur.md), 15 nov.
- **MOT-03** :
  - toute combinaison de valeurs invalide est refusée **avant** le calcul ;
  - le message nomme la règle, la cible quand ce n'est pas l'établissement, et propose une correction ;
  - un test par famille de règles.
- **MOT-04** :
  - le même jeu est résolu par les deux moteurs et noté par l'évaluateur indépendant ;
  - la décision est écrite dans [decisions.md](../decisions.md), avec son coût (licence de `ScoreAnalysis` en 2.x).
- **MOT-06** : un collège de démonstration avec deux langues vivantes réparties sur plusieurs classes est généré **sans conflit d'élève**. C'est le jalon de l'étape 3.
- **MOT-09** : pour une absence saisie, la proposition nomme un enseignant libre qui peut tenir la matière ; après validation, les deux enseignants sont prévenus. Un parcours le prouve.
- **MOT-08** : deux écoles lancent un calcul en même temps ; la seconde voit sa place dans la file ; aucune ne bloque l'autre.
- **MOT-13** : voir le § 1 de [sa conception](../../conception/moteur-planification/mot-13-contraintes-declarees.md). En 13a, une contrainte invalide est refusée avec une phrase, le contrôle de place bloque la génération en nommant les contraintes en cause, et le problème de l'école d'origine ne change pas. En 13b, le collège fictif respecte ses contraintes, ou le bilan dit pourquoi.

## Exigences produit

EP-4 (chaque refus s'explique), EP-10 (rapide à grande échelle).

## Décisions

- **D-09 amendée le 4 novembre** : 26 règles strictes verrouillées, 22 strictes réglables, 86 souples.
- **Choix du moteur** : tranché par la mesure (MOT-04).
- **Primaire et maternelle** : saisie simple tant que Q-07 n'est pas tranchée.

## Conception et références

- [README du moteur](../../conception/moteur-planification/README.md)
- [Conception de MP-1](../../conception/moteur-planification/conception-mp1.md)
- [Relecture du contrat de MP-1](../../conception/moteur-planification/relecture-mp1-contrat.md)
- [Conception de MOT-13 : contraintes déclarées](../../conception/moteur-planification/mot-13-contraintes-declarees.md)
- [Catalogue et profils](../../conception/moteur-planification/catalogue/profils.md)
- Archives : [planification adaptative](../../archives/plans/planner-multi-etablissements/06-planification-adaptative.md)
