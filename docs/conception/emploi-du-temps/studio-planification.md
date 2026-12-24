# Le studio de planification · vision d'ensemble

| | |
|---|---|
| Module | [Planification (EDT)](../../plan/modules/EDT-emploi-du-temps.md), bloc C du pilote du supérieur |
| Branche | `etude/edt-09-studio-planification` |
| Rédigé par | la session Claude Code de RLufwa, le 7 décembre 2026 |
| Mission | décision du chef du 7 déc. : RLufwa conçoit **tout** le studio. Conception seule, aucune ligne de code. **Le chef valide ; personne d'autre** |
| État | **visée par le chef le 21 déc. 2026, vers 19 h 30** (outil de questions, « tels quels »), après le visa sous réserve du 7 déc. La question 16 est réglée par N6 de l'[avenant d'EDT-09](edt-09-avenant-nos.md) (un compte par testeur) ; **la question 12 (modèles de contraintes) reste ouverte**, avec le visa du plan C (MOT-13c), attendus avant ses étapes c1 et c2. Les plans B (EDT-09) et D (IAG-02) sont visés le même jour |
| Relue | le 7 déc., après la relecture du coordinateur (huit points). **Décision du chef du 7 déc. appliquée** : tant qu'un changement n'est pas publié, **l'enseignant voit la version publiée**, comme les étudiants ; la publication le prévient aussi, une seule fois, avec la liste de ses changements |
| Visa | **7 déc.**, sous réserve : (1) mois **publié** : l'enseignant voit la version publiée et l'appel la suit ; mois **jamais publié** : rien ne change, il voit les séances de travail et fait l'appel dessus (remplace la proposition 19) ; (2) création d'une séance en mois publié : **publiée aussitôt depuis l'écran actuel** (décision B ci-dessous), § 3.3 ; (3) publication par filière et par mois, sans case par classe ; (4) toutes les lectures des séances d'un enseignant passées en revue, § 3.3 |
| Corrigée | **9 déc.**, d'après la relecture du coordinateur et **deux décisions du chef du 7 déc.** : **A** : hors du studio, rien ne change (sur un mois publié, une séance annulée, déplacée ou remplacée depuis les écrans actuels reste publiée et notifiée aussitôt, décision du 21 octobre ; seul le studio attend « Publier ») ; **B** : une séance **créée** depuis l'écran actuel sur un mois publié est **publiée aussitôt**, enseignant et étudiants prévenus (ma proposition « ne plus prévenir » est écartée). Corrections : § 3.3 (A, B, séance qui change de mois), § 3.7 (deux gestes de « À placer »), § 7 (ordre : l'étape 9 avant l'étape 3), questions 4, 22, 29, 30 (relecture du 9 déc.) |
| Ce que ce document ne refait pas | EDT-03 (explication des conflits, visée) ; le solveur (MOT-14) ; les demandes de cours des élèves (après le pilote) |

**Une seule migration est prévue par cette vision : le verrou d'une séance (question 9).** Le reste tient sur les tables existantes, **sauf si le chef répond à la question 20 en demandant d'enregistrer les séances non placées par une génération** (voir § 3.7).

Légende des preuves : **[F]** fait lu dans le code ou un document (fichier et ligne) ; **[H]** hypothèse ; **[R]** recommandation. L'application n'a pas été lancée : l'audit porte sur le code d'`origin/main` (les trois fichiers de documentation mis à part, identique à la branche).

## 0. En bref

Aujourd'hui, pour changer un emploi du temps, le planificateur passe par **cinq écrans** : la grille (qu'il ne peut que regarder), la liste des séances (où l'on crée, modifie, supprime), un assistant de créneaux (pour déplacer), la page Conflits et l'emploi du temps du mois (pour publier). Un conflit n'apparaît qu'**après** l'envoi. Une séance déplacée est publiée et notifiée aussitôt. On ne peut ni annuler, ni verrouiller une séance, ni modifier une contrainte.

Le studio réunit ces gestes sur **une seule page**, autour d'un seul objet : **le lot de changements**. Les trois façons de travailler (à la main, par génération, par l'assistant) produisent chacune un lot. Le lot se lit, se confirme, s'annule, puis se publie. Rien d'important ne change sans que la personne l'ait vu.

Trois idées tiennent le tout :

1. **Un lot, trois sources.** Un déplacement à la main, un résultat de génération et une carte de l'assistant arrivent dans le même panneau, avec la même carte avant/après.
2. **Appliquer n'est pas publier.** Appliquer écrit dans l'emploi du temps de travail ; publier prévient les personnes. La publication a son résumé et, après EDT-10, la validation de la direction.
3. **Le verdict avant le geste.** Chaque créneau dit s'il est possible, possible avec une préférence non tenue, ou impossible, avec la raison tirée du catalogue d'EDT-03.

## 1. Synthèse de l'audit et problèmes prioritaires

### 1.1 Faits relevés

**Interface**

| N° | Fait | Preuve |
|---|---|---|
| F1 | La grille est FullCalendar, plugin `timegrid` seul, vue semaine fixe, 8 h 30 à 18 h 30 en dur, **lecture seule** : ni création, ni glisser, ni clavier de déplacement, ni annulation, ni aperçu de conflit, ni verrou, ni légende | [F] `frontend/src/components/emploi-du-temps/EnhancedTimetable.jsx:205-206`, `:214-215`, `:223` |
| F2 | `@fullcalendar/interaction` est déjà dans les dépendances et n'est importé nulle part | [F] `frontend/package.json:23-27` |
| F3 | Filtres de la grille : groupe, enseignant ou tout le campus. Aucun filtre par salle ni par campus, aucune combinaison | [F] `pages/emploi-du-temps/EmploiDuTempsAdmin.jsx:82-118` |
| F4 | Création, modification, suppression : sur la **liste paginée** des séances, avec une boîte de dialogue ; déplacer = assistant de créneaux | [F] `pages/gestion/Affectations.jsx:187`, `:227`, `:278`, `:315-331` |
| F5 | Un conflit se lit **après** l'envoi : réponse 409 puis `ViolationsDialog`, avec forçage justifié. `POST /affectations/verifier` existe côté serveur, **aucun écran ne l'appelle** | [F] `Affectations.jsx:313`, `components/planning/ViolationsDialog.jsx` ; `backend/routes/affectationRoutes.js:43` ; `frontend/src/services/api.js:422-440` |
| F6 | La publication se fait par mois et par filière, jamais par séance ni par lot | [F] `components/edt/PublicationMois.jsx`, `pages/EdtMensuel.jsx:100` |
| F7 | L'onglet « Règles de génération » crée et retire une contrainte (brouillon, aperçu, appliquer). **Il ne la modifie pas** : une ligne n'a que « Retirer » ou « Garder » | [F] `components/configuration/ListeContraintes.jsx:72-73`, `AssistantContrainte.jsx`, `BarreBrouillon.jsx` |
| F8 | Les contraintes dont la date de début est dans le futur **ne sont pas dans l'onglet** (l'historique les montre sous « prévue ») | [F] `ListeContraintes.jsx:4` ; `configurationApi.js:30-31` |
| F9 | L'effet d'une contrainte se lit par des pastilles et des avertissements (« sans effet »), **sans nombre de séances touchées** | [F] `ListeContraintes.jsx:15-16`, `:60` ; `i18n/ressources/configuration.regles.fr.js:147` |
| F10 | Six modèles de contrainte : plage interdite, plage à éviter, moment de la journée, plafond par jour, répartition dans la semaine, ensemble ou séparé | [F] `configuration.regles.fr.js:94-101` ; `backend/services/moteur/contraintes/gabarits.js` |
| F11 | Génération : choix de la période et des filières, puis suivi (sonde toutes les 2 s, trois étapes, « Arrêter » garde la meilleure solution), puis rapport. **Aucun écart avec le planning publié, aucune étape « appliquer »** : la génération écrit des séances vivantes | [F] `components/generation/LancementGeneration.jsx:36-76`, `useSuiviGeneration.js:34`, `RapportGeneration.jsx:60-70` ; `backend/services/generation/timefold/deploiement.js:140` |
| F12 | Arabe absent de tous ces écrans ; propriétés gauche/droite en dur ; FullCalendar sans `direction` ; textes français en dur dans `Affectations.jsx`, `SeanceDialog.jsx`, `ListeSeances.jsx` | [F] `frontend/src/i18n/index.js:23-29` ; `EnhancedTimetable.jsx:141`, `:145`, `:208-209` |
| F13 | Cibles : boutons d'action en `size="small"`, aucune taille de 44 px imposée. Pas de squelette de chargement sur la grille | [F] `components/affectations/ListeSeances.jsx:46-48` ; `EmploiDuTempsAdmin.jsx:127-131` |
| F14 | Tests : axe-core couvre la configuration. **Aucun test ni axe sur la grille, l'écran Générer, ni la liste des séances** ; un seul test pour la génération et un pour les affectations | [F] `frontend/tests/parcours/configurationRegles.spec.cjs`, `generation.spec.cjs`, `affectations.spec.cjs` |

**Serveur et moteur**

| N° | Fait | Preuve |
|---|---|---|
| S1 | `validerAffectation` vérifie un placement **sans rien écrire** et rend des violations `{code, bloquant, message, forceable}` ; elle ne lit pas le navigateur : chaque appel relit la base si l'on ne passe pas de `cache` | [F] `backend/services/planning/affectationRules.js:172`, `:83-94`, `:233-391` |
| S2 | `enregistrerSeance` : transaction, verrou, revalidation, 409 si bloquant, forçage réservé à l'administration avec justification, historique, conflits ouverts. **La publication et la notification sont à part** : `notifierChangementSeance`, appelée après l'écriture, publie la séance et prévient les personnes aussitôt (décision du 21 oct.) | [F] `backend/services/planning/seances.js:51-95`, `:195-196` ; `backend/controllers/affectationController.js` |
| S3 | **Il n'y a pas de brouillon de séances** : les séances vivantes sont l'emploi du temps de travail ; la version vue par les étudiants est celle de la dernière publication (`EnvoiEdt`, `versionPubliee.js`). Le seul retour arrière est le snapshot d'une génération | [F] `backend/services/calendrier/versionPubliee.js` ; `backend/services/generation/SnapshotService.js` ; `generationAutomatiqueRoutes.js` |
| S4 | **Aucun champ de verrou sur une séance.** `epinglee` n'existe que dans le solveur et se reconstruit à chaque génération (séances qui reviennent deux fois) | [F] `solver/src/main/java/ma/hestim/solver/domain/Lecon.java:46-47` ; `backend/services/generation/timefold/probleme.js:174-186` |
| S5 | Aucun état « demandé », « validé » ou « publié » pour un emploi du temps. EDT-04 et EDT-10 sont « à faire » | [F] `docs/plan/modules/EDT-emploi-du-temps.md:63`, `:68` |
| S6 | Une contrainte est **immuable** : modifier = retirer + ajouter dans une nouvelle version de paramètres (`POST /api/moteur/versions` puis `/appliquer`). Elle n'a ni date de début propre, ni colonne « actif » : la date est celle de la version | [F] `backend/migrations/0080` ; `moteurValeursRoutes.js` ; `docs/conception/moteur-planification/mot-13-contraintes-declarees.md` § 6 |
| S7 | Six modèles de contrainte couvrent **22 des 134 règles** du catalogue du moteur (48 strictes, 86 souples) | [F] `docs/plan/modules/MOT-moteur.md` ; `docs/conception/moteur-planification/catalogue/` |
| S8 | Le solveur ne rend **aucune raison par séance non placée** ; le rapport donne trois motifs de préparation et un bilan par contrainte. EDT-03 (visée) ajoute un catalogue de 38 codes avec solution | [F] `backend/services/generation/timefold/probleme.js:104-112` ; `docs/conception/emploi-du-temps/edt-03-explication-conflits.md` § 4 |
| S9 | Le noyau de MOT-14 est sur `main` comme moteur de génération complète (`SOLVER_MOTEUR=noyau`) ; sa classe `Deplacements` (grille des positions d'une séance, test d'une pose) **n'a aucune route** | [F] `solver/.../noyau/Deplacements.java` ; `solver/.../rest/EmploiDuTempsController.java` |
| S10 | Temps mesurés : génération complète 86 à 99 s (480 étudiants), 156 à 227 s (960). **Aucune mesure de verdict ni de réoptimisation locale** | [F] `docs/conception/moteur-planification/mesures.md:8-13` |
| S11 | Les droits d'ADM-01 existent en code (`planning.lire`, `ecrire`, `forcer`, `generer`, `publier`, `valider`) mais **aucune route de planning ne les utilise** : tout reste `requireAdmin` | [F] `backend/services/habilitations/matrice.js` ; `habilitationMiddleware.js` |
| S12 | Aucun événement de planification dans le journal de sécurité ; l'historique des séances est dans `HistoriqueAffectation`, dont la route de lecture est désactivée | [F] `backend/services/journalSecurite.js` ; `backend/app.js:23`, `:176` |
| S14 | **L'écran de l'enseignant lit les séances de travail**, pas la version publiée ; l'enseignant n'a **aucune version publiée** | [F] `frontend/src/pages/emploi-du-temps/EmploiDuTempsEnseignant.jsx:22` (`affectationAPI.getByEnseignant`) ; `backend/controllers/affectationController.js:200` (`getAffectationsByEnseignant`) |
| S15 | **La publication ne prévient que les étudiants** : `envoyerClasse` crée une notification (et un push) par étudiant de la classe, puis un courriel, et enregistre `EnvoiEdt` **par classe et par mois** (les lignes publiées, avec `id_user_enseignant`) ; `publierEdtDuMois` publie **les classes d'une filière pour un mois** | [F] `backend/services/calendrier/envoiEdt.js:60-115` ; `backend/services/calendrier/versionPubliee.js:34-47` |
| S16 | L'étudiant lit la version publiée (`lignesDesClasses`, `appliquerVersionPubliee`), son agenda exporté aussi ; **l'agenda exporté de l'enseignant lit les séances de travail** | [F] `backend/services/planning/monEmploiDuTemps.js:131-132` ; `backend/services/calendrier/ics.js:174-175` (étudiant), `:211-228` (enseignant) |
| S17 | **L'appel** se fait sur la séance de travail : refus si la séance est annulée ou si sa date de travail n'est pas aujourd'hui | [F] `backend/services/presences/appel.js:109-110` |
| S18 | Le mobile lit déjà l'emploi du temps **de l'étudiant** publié ; il n'existe pas d'écran d'enseignant (MOB-02, bloc D) | [F] `mobile/src/api/donnees.js:34` ; `backend/services/planning/monEmploiDuTemps.js:1-17` |
| S19 | Le statut **`a_reprogrammer`** existe : une séance « reportée à une date inconnue » **garde sa date et son créneau d'origine** (colonnes obligatoires), n'occupe aucune ressource (`STATUTS_ACTIFS` ne le contient pas) et se publie « reportée · date à venir » | [F] `backend/models/Affectation.js:17-19` ; `backend/services/planning/reportPlusTard.js:24-37` ; `backend/services/planning/affectationRules.js:41` |
| S21 | Les séances d'un enseignant se lisent à **une quinzaine d'endroits** (écran, agenda, « Mes classes », appel, appel hors ligne, rappel, quiz, lien visio, statistiques, suivi, imprévus…) ; **toutes lisent le travail** | [F] `backend/services/planning/mesClasses.js:46-60` ; `backend/services/quiz/lancement.js:31` ; `backend/services/studio/sessions.js:48-52` ; `backend/services/quiz/parties.js:75` ; `backend/services/presences/horsLigne.js:48` ; `backend/services/presences/rappelAppel.js:31,45` ; `backend/services/planning/lienVisio.js:32-36` |
| S22 | `createAffectation` **prévient l'enseignant dès la création** (`notifierNouvelleAffectation`, notification et courriel) et ne publie rien | [F] `backend/controllers/affectationController.js:112-135` ; `backend/utils/notificationHelper.js:104-125` |
| S20 | **Une séance non placée par la génération n'est pas une ligne** : le rapport compte des enseignements incomplets (heures restantes) | [F] `backend/services/generation/timefold/rapport.js` ; `docs/conception/emploi-du-temps/edt-03-explication-conflits.md` § 2 (branche `feat/edt-03-explication-conflits`, pas sur `main`) |
| S13 | Un seul calcul de génération à la fois par processus (409 sinon) | [F] `backend/services/generation/timefold/generation.js:124` |

### 1.2 Problèmes prioritaires

Classés par ce qu'ils coûtent au planificateur, puis par ce qu'ils bloquent.

| Rang | Problème | Faits | Pourquoi ce rang |
|---|---|---|---|
| P1 | **Déplacer une séance coûte cinq écrans et un refus à l'aveugle** | F1, F4, F5 | C'est la tâche la plus fréquente de la semaine [H : à vérifier par les cinq planificateurs du § 3.12] |
| P2 | **Un déplacement publie et notifie tout de suite** ; le lot n'existe pas ; **l'enseignant lit le travail et n'est pas prévenu à la publication** | S2, S3, S14, S15, F6 | Un glisser-déposer enverrait une notification par geste ; le chef veut que l'enseignant voie le publié et soit prévenu une fois |
| P3 | **On ne comprend pas pourquoi un placement échoue** | S8, F5 | EP-4 : un refus nomme la règle et propose une solution |
| P4 | **Aucun retour arrière** sur un geste, et aucun verrou | S3, S4 | Sans annuler ni verrouiller, personne n'ose toucher à un emploi du temps publié |
| P5 | **Les règles de génération ne se corrigent pas** | F7, F8, F9, S6, S7 | Quatre manques dits par le chef le 7 déc. |
| P6 | **Une génération n'offre ni écart au publié, ni étape d'application** | F11, S3 | Le résultat remplace l'emploi du temps vivant sans qu'on l'ait comparé |
| P7 | **Pas de validation ni de journal avant publication** | S5, S11, S12 | EDT-10 ; ADM-01 non branché |
| P8 | **Pas d'arabe, pas de droite à gauche, peu de tests d'accessibilité** | F12, F13, F14 | RI-14 à RI-19, RI-41, RI-59 bloquent une PR d'interface dès maintenant |

### 1.3 Hypothèses à vérifier

- **H1** La tâche la plus fréquente est de déplacer une séance. Aucun entretien n'a été fait ; l'étude 18 (§ 11) propose de vérifier par cinq planificateurs sur données fictives.
- **H2** Le verdict calculé dans le navigateur tient 400 ms sur la connexion lente d'EP-18. Rien ne le mesure aujourd'hui (S10).
- **H3** Un seul module partagé entre navigateur et serveur peut évaluer les règles sans diverger de `validerAffectation` (voir le risque R1).

## 2. Benchmark

Point de départ : les études 16, 17 et 18, lues le 5 décembre 2026. **Aucune source nouvelle n'a été consultée pour ce document** : les liens et les dates sont ceux de ces études. Rien n'est copié ; chaque ligne dit ce que le studio retient.

| Outil | Motif retenu | Où c'est dit | Ce que le studio en tire |
|---|---|---|---|
| Untis | créneaux favorables pendant le glisser ; verrou ; piles comptées | étude 18, § 9.4, 9.8, 9.9 (aide Untis, lue le 5 déc.) | trois états de verdict avec raison ; « À placer » avec son compte |
| aSc TimeTables | carte posée même interdite, marquée ; panneau des cartes non placées | étude 18, § 9.4, 9.9 | on peut **poser** une séance en conflit dans le lot, marquée, **sans l'appliquer** |
| Index Education EDT | diagnostic de ce qui empêche un placement | étude 18, § 9.5 (guide pratique 2022, non lu en entier) | la raison au focus du créneau, sans fenêtre à part |
| Prime Timetable | annuler, rétablir, historique ; régénérer en gardant les cartes épinglées ; déplacements entre bâtiments | étude 16, § 2 | annuler pas à pas ; la génération respecte les séances verrouillées |
| QB365 | résumé de validation avant publication ; proposition de remplaçant | étude 16, § 3 | résumé avant publication (RI-55) |
| nOS | douze raisons ; écart au meilleur possible ; cartes de l'IA à confirmer ; scénarios | étude 16, § 1, 6 | catalogue d'EDT-03 ; P-91 ; carte commune avec IAG-02 ; scénarios **différés** (P-96) |
| Google Agenda, Linear | grille connue ; « z » annule ; palette Ctrl+K ; « ? » | étude 18, § 9.12 | mêmes conventions, jamais seules (RI-11) |

**Ce que les sources ne disent pas, et que le studio traite** : aucune aide lue ne décrit une voie sans glisser (étude 18, § 10, point 1) ; aucun des outils lus n'est en arabe de droite à gauche natif ; aucun ne gère les groupes emboîtés CM, TD, TP du supérieur avec le déplacement en bloc d'un CM et de ses TD.

**Ce qui manque au benchmark** et que je ne comble pas ici : les écrans de génération et de gestion des contraintes de ces outils (Prime liste une trentaine d'exigences, étude 16 § 2). Pour MOT-13c, la question 12 demande au chef des exemples de règles de son école plutôt que de recopier une liste de concurrent.

## 3. Conception

### 3.1 Architecture de l'information

Une entrée de menu **« Planification »**, trois zones, un seul état d'avancement visible.

```text
Planification
├─ Préparer     données, règles de génération (MOT-13c), contrôle avant calcul
├─ Construire   le studio : grille, À placer, lot, assistant, génération
└─ Publier      résumé, demande de validation (EDT-10), publication
```

L'état de l'emploi du temps s'affiche en permanence en tête de page (RI-09) : **En construction**, **Validation demandée**, **Renvoyé** (avec le motif), **Validé**, **Publié**. Avant EDT-10, seuls « En construction » et « Publié » existent.

Les écrans actuels ne disparaissent pas d'un coup. La liste des séances reste l'écran de la saisie en série, de la recherche et de l'export. Le studio la remplace pour **déplacer**, pas pour tout le reste.

### 3.1 bis L'écran, revu le 12 décembre

La maquette de cette vision a été écartée par le chef (9 déc.). L'écran est **redessiné dans le plan** : [EDT-09, § 4, « L'écran du studio »](edt-09-studio-planification.md) (zones, geste pas à pas, équivalent clavier de chaque geste, états). **Ce document ne décrit plus l'écran** ; les règles de ce chapitre (trois zones, états, libellés, plafond de cinq commandes) **restent**.

### 3.2 Les trois modes et leur articulation

| Mode | On part de | On obtient | Où |
|---|---|---|---|
| **À la main** | une séance choisie, déplacée sur la grille ou par « Déplacer vers… » | un changement dans le lot | grille |
| **Par génération** | des règles et des données préparées | un lot (séances placées, déplacées ou non placées) ou, pour un premier semestre, l'emploi du temps de travail complet | bouton « Générer… » du studio |
| **Avec l'assistant** | une phrase en langage naturel (IAG-02) | des cartes de changement à garder ou à ajouter au lot ; un **réajustement** entre dans le lot comme un groupe signalé, que la personne garde, ajuste ou annule ; rien n'est écrit avant « Appliquer » (P-93, révisée le 9 déc.) | panneau latéral |

Ils se combinent par **le lot** : on génère, on déplace trois séances à la main, on demande à l'assistant de décaler un enseignant, on lit le lot, on applique. Les séances verrouillées restent en place dans les trois modes.

**Le lot** est une liste de changements, chacun avec son avant/après, sa source (main, génération, assistant), son verdict et sa raison. Un format unique, partagé avec IAG-02 (la « carte de changement » d'EDT-09, § 4).

**Deux natures de proposition, un seul format [R].** Le lot ne contient que des **séances**. Les propositions de l'assistant sur une **disponibilité d'enseignant** ou sur l'**effectif d'un groupe** ne sont pas des séances : elles ne passent ni par `validerAffectation` ni par le lot, et elles s'appliquent à « Confirmer » par leur service. Pour que le studio et IAG-02 gardent **une seule enveloppe**, la carte gagne un champ `objet` : `seance` (six types : `deplacer`, `changer_salle`, `changer_enseignant`, `placer`, `annuler`, `retirer` ; `retirer` met la séance « à reprogrammer » sans demande, § 3.7), `disponibilite` ou `effectif`. Même enveloppe pour tous (`id`, `version`, `origine`, `avant`, `apres`, `verdict`, `violations`) ; **le lot n'accepte que `objet = seance`**. Les plans d'EDT-09 (§ 4) et d'IAG-02 reprennent cette définition après le visa.

### 3.3 Où vit le brouillon, et qui voit quoi [R]

**Décision du chef (7 déc., précisée au visa).** Sur un **mois publié**, tant qu'un changement n'est pas publié, **l'enseignant voit la version publiée**, comme les étudiants, et l'appel la suit ; sur un **mois jamais publié**, rien ne change (il voit le travail). La publication **prévient aussi l'enseignant, une seule fois, avec la liste de ses changements**. Aujourd'hui l'écran de l'enseignant lit les séances de travail (S14) et la publication ne prévient que les étudiants (S15) : les deux changent.

Les faits (S3) donnent une conception sans nouvelle table :

- **Le lot en cours** vit dans le navigateur de la personne (par session de studio). Un lot que l'on n'a pas appliqué n'existe pas pour les autres.
- **« Appliquer »** écrit les changements dans les séances de travail, en **une transaction** (tout ou rien) et **sans publier ni notifier**. Le studio appelle `enregistrerSeance` sans appeler `notifierChangementSeance` (S2) ; la route du lot gère la transaction et laisse la publication au bouton « Publier ».
- **Le brouillon visible** est l'écart entre les séances de travail et la dernière version publiée. Le mécanisme existe déjà : `PublicationMois.jsx` montre « changements non publiés par classe ».
- **« Publier »** montre le résumé (séances changées, **étudiants et enseignants** prévenus, conflits restants), publie, puis envoie **une seule notification par personne**.

**Ce que chacun voit entre « Appliquer » et « Publier »** :

| Qui, quoi | Aujourd'hui | Avec la décision |
|---|---|---|
| Étudiant : écran, agenda exporté, mobile | version publiée (S16, S18) | inchangé |
| **Enseignant : écran** | séances de travail (S14) | **mois publié : version publiée** (mois jamais publié : travail) : une nouvelle lecture, sœur de `seancesDeLEtudiant`, qui rassemble les lignes publiées dont `id_user_enseignant` est le sien ; le co-enseignement se lit sur le service de l'enseignement [H : à confirmer, la ligne publiée ne porte pas l'enseignement] |
| **Enseignant : agenda exporté** | séances de travail (S16, `ics.js:211-228`) | **même règle**, par la même lecture |
| **Enseignant : mobile** | écran d'enseignant non construit (S18) | **MOB-02 lira la même lecture** : le contrat est posé ici, rien à changer dans le mobile existant |
| **Appel** | séance de travail, date de travail du jour (S17) | **mois publié** : suit la version publiée ; **mois jamais publié** : séance de travail (**question 18**, décidée) |
| Planificateur (rôle 9), direction | séances de travail | séances de travail, avec le signe « modifiée, non publiée » ; la direction valide ce qu'elle voit (EDT-10) |
| Observateur, intervenant | séances de travail ou publiées selon le cas | **même règle que l'enseignant** : publié sur un mois publié, travail sinon (proposition) |
| **« Mes classes »** (`mesClasses.js`) | classes déduites des **services** et des **séances de travail** (S21) ; séance en cours, état de l'appel | les **classes** viennent toujours des services et de l'emploi du temps ; la **séance en cours** et son **appel** suivent la règle de l'appel. Voir la revue des lectures ci-dessous |

**Règle décidée par le chef (questions 18 et 19).** Elle dépend de l'état **du mois de la séance**, jamais de la personne :

- **mois publié** (au moins une des classes de la séance a une version publiée de ce mois) : l'enseignant voit la **version publiée**, et l'**appel la suit** : une séance déplacée et non publiée ne peut pas être ouverte à sa nouvelle date tant qu'on n'a pas publié ; le studio le dit au planificateur à l'application (« 3 séances modifiées pour aujourd'hui ne sont pas publiées ») ;
- **mois jamais publié** : **rien ne change** : l'enseignant voit les **séances de travail** et fait l'appel dessus. Il n'y a pas d'écran « pas encore publié ».

Ces deux lignes valent pour une séance qui reste dans son mois. **Une séance déplacée dans un autre mois** suit la règle « tant qu'elle a une ligne publiée, l'enseignant lit cette ligne » (question 29, plus bas).

**Qui lit le publié** : la nouvelle lecture (sœur de `seancesDeLEtudiant`) ne prend la version publiée **que sur un mois publié**. Elle rend, pour chaque séance, sa **source** (`publie` ou `travail`) ; un seul module décide, les écrans ne recalculent rien.

**Avant la première publication d'un mois**, rien ne change par rapport à aujourd'hui : enseignants et étudiants lisent ce que leurs écrans lisent déjà (les étudiants ne voient que le publié, donc rien ; les enseignants voient le travail). « Appliquer » reste de la construction pure. **Après la première publication de ce mois**, enseignants et étudiants ne voient plus changer ce mois qu'à la publication suivante.

**Hors du studio, rien ne change (décision A du chef, 7 déc.).** Les écrans actuels (liste des séances, boîte de dialogue, report, imprévu) gardent le comportement de la décision du 21 octobre : sur un **mois publié**, une séance **annulée, déplacée ou remplacée** reste **publiée et notifiée aussitôt** (`notifierChangementSeance`, S2 : `publierSeance` puis notification de l'enseignant et des étudiants). **Seul le studio attend « Publier ».** Aucune étape d'EDT-09 ne change `updateAffectation`, `deleteAffectation` ni les reports.

**Créer une séance sur un mois publié (question 22, décision B du chef, 7 déc.).** Aujourd'hui `createAffectation` crée la séance **et prévient l'enseignant tout de suite** (`notifierNouvelleAffectation`, « Nouvelle affectation de cours »), **sans rien publier** : les étudiants ne la voient qu'à la publication suivante (S22). **Décision B** : une séance **créée depuis l'écran actuel** sur un **mois publié** est **publiée aussitôt** (`publierSeance`), l'**enseignant et les étudiants sont prévenus** ; la séance a donc une ligne publiée et l'enseignant la lit. Ma proposition « ne plus prévenir » est **écartée**. Sur un **mois jamais publié**, rien ne change (enseignant prévenu, rien de publié, il lit le travail). **Dans le studio**, une séance créée (carte `placer`) attend « Publier » comme tout le lot. Le décideur du mois est le module de la règle ci-dessus ; **c'est le seul changement de comportement des écrans actuels**.

**Une séance qui change de mois dans le studio (question 29).** Le mois qui décide est celui de la **ligne publiée de la séance**, pas celui de sa nouvelle date. Le module lit **séance par séance**, dans cet ordre :

1. la séance a une **ligne publiée** (dans un mois publié, quel qu'il soit) : l'enseignant lit **cette ligne**, à sa date publiée, **même si la séance a été déplacée dans un autre mois** ; l'appel la suit ;
2. sinon, et si le **mois actuel** de la séance est publié : la séance est **nouvelle et non publiée**, l'enseignant ne la voit pas ;
3. sinon (mois jamais publié, aucune ligne) : il lit le **travail**.

Trois cas en découlent. (a) **Mois publié vers mois jamais publié** : l'enseignant lit l'ancienne ligne jusqu'à la publication du mois d'origine ; la séance sort alors de cette ligne et il lit le **travail** (mois jamais publié) ; la notification dit « déplacée au <date de travail> », ce qu'il lit déjà. (b) **Mois jamais publié vers mois publié** : la séance n'a pas de ligne et son nouveau mois est publié (règle 2) : **elle disparaît de l'écran de l'enseignant jusqu'à la publication**, sans qu'il en ait été prévenu. Le studio le dit au planificateur **à l'application** (« 1 séance passe d'un mois non publié à un mois publié : l'enseignant ne la verra qu'à la publication »), et la publication prévient l'enseignant d'une « nouvelle séance ». (c) **Mois publié vers mois publié** : la séance disparaît du premier mois dès qu'on le publie, et n'entre dans le second qu'à sa publication ; entre les deux, l'enseignant ne la voit plus (règle 2). **Le résumé de publication lie les deux mois** : ils sont proposés, cochés et décochés **ensemble**, avec « cette séance change de mois ». Les étudiants, eux, lisent déjà par classe et par mois : une séance qui quitte un mois publié pour un mois jamais publié disparaît de leur écran à la publication du premier, et le résumé la compte (« n séances quittent ce mois pour un mois non publié »).

**Revue des lectures d'une séance par un enseignant (S21).** Une seule règle les gouverne : ce que l'enseignant **voit ou fait** suit la règle de l'appel ; ce que le **planificateur** fait (imprévus, absence, statistiques, suivi) lit le travail. Le tableau dit où chaque lecture passe :

| Lecture | Fichier | Aujourd'hui | Avec la règle |
|---|---|---|---|
| Écran « mon emploi du temps » | `EmploiDuTempsEnseignant.jsx:22`, `affectationController.js:200` | travail | **règle** (mois publié : publié) |
| Agenda exporté | `ics.js:211-228` | travail | **règle** |
| « Mes classes » : classes | `mesClasses.js:46-60` | services + séances de travail (fenêtre de 120 jours avant, 180 après) | **inchangé** : une classe se déduit d'un service, pas d'une séance non publiée ; une séance nouvelle non publiée ne crée pas de classe pour l'enseignant tant que le service ne la porte pas |
| « Mes classes » : séance en cours, prochaine séance, état de l'appel | `mesClasses.js` | travail | **règle** |
| Appel (ouverture, saisie) | `appel.js:109-110` | travail, date du jour | **règle** |
| Appel hors ligne (préparation) | `horsLigne.js:48` | travail | **règle** |
| Rappel d'appel (à l'enseignant et aux co-enseignants) | `rappelAppel.js:31,45` | travail | **règle** : on ne rappelle pas un appel que l'enseignant ne voit pas |
| **Lancement d'un quiz depuis une séance** | `quiz/lancement.js:31` ; `studio/sessions.js:48-52` (`verifierSeance`) ; `quiz/parties.js:75` | séance de travail dont il est l'enseignant | **règle** : sur un mois publié, **seule une séance publiée** peut porter un quiz (sinon « séance introuvable », 404, comme aujourd'hui pour une séance qui n'est pas la sienne) ; l'identifiant de séance reste le lien, donc les quiz existants ne bougent pas |
| Lien de visioconférence | `lienVisio.js:32-36` | travail | **règle** |
| Devoirs (liste, rendus) | `devoirs/*.js` | par module et par enseignant, pas par séance | **inchangé** |
| Statistiques, suivi de l'enseignement, imprévus, report, occupation de salles | `statistiquesController.js`, `suivi.js`, `imprevus.js`, `occupations.js` | travail | **inchangé** : ce sont des outils de planification ; ils lisent le travail |

Cette revue porte sur les fichiers qui nomment `id_user_enseignant` ; **elle ne prétend pas être exhaustive**. Elle donne les **sept lectures à faire changer** (écran, agenda, « Mes classes » en cours, appel, appel hors ligne, rappel, quiz, lien visio) : c'est une **étape du plan d'EDT-09**, avec un test par lecture, et la liste se complète au code (question 23).

**Comment un lot se rattache à la publication.** La publication existe **par classe et par mois** (S15) ; un lot ne suit pas ce découpage : ses séances tombent dans plusieurs mois et plusieurs classes (une séance suit sa classe, ses ancêtres et ses mutualisations). Le rattachement est donc **calculé, jamais stocké** [R, question 21] :

1. chaque séance de travail a sa date (donc son **mois**) et ses **classes** ; l'écart avec les lignes publiées (`EnvoiEdt.seances`) donne les **(filière, mois) à publier** ;
2. l'écran « Publier » liste ces **filières, par mois**, avec le nombre de séances changées ; il propose d'abord **tout ce qui est modifié**, et chaque ligne (filière, mois) se décoche ; **il n'y a pas de case par classe** : `publierEdtDuMois` publie toutes les classes d'une filière pour un mois, et le découpage ne change pas (§ 6.4). Une séance qui touche **deux filières** (mutualisation) est signalée dans les deux lignes : « cette séance touche aussi la filière Y, non publiée ». Le **numéro du lot** (`studio:lot-<id>` dans `HistoriqueAffectation`) dit d'où vient chaque changement ;
3. « Publier » appelle `publierEdtDuMois` pour chaque (filière, mois) choisi (le point unique d'EDT-04 et d'EDT-10) ;
4. un mois **jamais publié** y apparaît « première publication » : il notifie toute la classe, pas seulement les changements.

**Une seule notification par enseignant et par action « Publier »** [R] : après avoir publié toutes les lignes (filière, mois) choisies, le serveur compare, **séance par séance**, la ligne publiée avant et après, **toutes classes confondues** (une séance commune à plusieurs classes compte une fois, par son identifiant), puis regroupe les changements **par enseignant** : l'enseignant de la nouvelle ligne et **celui de l'ancienne** si ce n'est plus le même (celui qui perd une séance doit le savoir). Chaque enseignant reçoit, par les mêmes voies que les étudiants (notification, push, courriel), **un message** : la liste de **ses** changements (au plus douze lignes, puis « et N autres », comme `CHANGEMENTS_MAX_MESSAGE`) et le lien vers son emploi du temps publié. Un enseignant sans changement ne reçoit rien.

**Annuler après avoir appliqué** : `HistoriqueAffectation` garde les anciennes données (S12). Le studio propose « Annuler ce lot », qui construit le lot inverse, le montre et attend « Appliquer » (RI-54). Tant que rien n'est publié, aucune personne n'est touchée, enseignants compris.

### 3.4 Données et contraintes

- **Données du studio** : une route de lecture rend, pour la semaine et le périmètre demandés, les séances de toutes les ressources, les salles (capacité, type, équipement, campus), les disponibilités, les plages déclarées et les événements du calendrier. C'est le jeu de données du verdict dans le navigateur. Il porte un numéro de version pour détecter qu'il est périmé (question 11).
- **Contraintes** : le studio **lit** les contraintes en vigueur (celles de `validerAffectation` : plages interdites bloquantes, plages à éviter en avertissement) ; il ne les écrit pas. L'écriture reste à l'onglet « Règles de génération », dans la zone **Préparer**.
- **Règles de l'école et droits** : les services vont dans `backend/services/planning/studio/`, les routes sous `/api/studio-planification/*` (décision du coordinateur, 6 déc.) ; les droits sont ceux d'ADM-01 (`planning.ecrire`, `planning.forcer`, `planning.generer`, `planning.proposer`, `planning.publier`, `planning.valider`), au rôle 9 (responsable de planification), portée de la séance (hors portée : 404). **Une seule réponse pour le droit de réarranger (question 8)** : le **réarrangement local** et la demande à l'**assistant** exigent `planning.ecrire` (ils proposent des changements de séances que la personne a le droit d'écrire ; ils n'écrivent rien) ; **`planning.generer`** ne sert qu'à la **génération** complète, à portée école.

### 3.5 Prévisualiser

Pendant le geste, **chaque créneau de la grille** montre l'un de trois états, chacun avec une icône **et** un mot :

| État | Signe | Texte |
|---|---|---|
| Possible | coche | « Libre » |
| Possible, préférence non tenue | point d'exclamation | « Possible, mais… » + la préférence (vœu d'enseignant, marge de capacité, salle à distance) |
| Impossible | croix | la raison courte (« Salle B12 : 30 places, groupe de 42 ») |

Les codes de violation de `validerAffectation` se rangent ainsi : un code **bloquant** donne « Impossible » ; un code non bloquant (`marge_capacite`, `salle_distanciel`, `voeu_eviter`, `hors_equipe`, S1) donne « Possible, mais… ». Le texte vient du catalogue d'EDT-03 : **pas de seconde table de raisons**.

Le calcul se fait dans le navigateur sur le jeu de données chargé, en moins de 400 ms (décision du chef). Au-delà, un indicateur « vérification… » (RI-51). Le serveur **revalide à « Appliquer »** et garde le dernier mot.

**Un seul évaluateur, pas deux [R, choix justifié].** Deux options : (a) **un module pur partagé** (`shared/planning/verdict/`), que `validerAffectation` appelle lui aussi après avoir chargé ses données : **le même code des deux côtés** ; (b) un **second module** écrit à côté de `validerAffectation`, relié par un test de parité. **Je retiens (a).** En (b), les deux copies divergent tôt ou tard, et un test de parité ne couvre que les cas qu'il contient ; en (a) une règle corrigée l'est partout, l'assistant d'IAG-02 s'en sert pour son « et si » (même évaluateur), et le test de parité se réduit à vérifier le chargement des données. **Le coût** : refaire `validerAffectation` (`affectationRules.js`, environ 400 lignes, appelée par `seances.js`, l'assistant de créneaux, le déploiement et les reports). **La parade** : l'étape 1 écrit d'abord des **tests de caractérisation** de `validerAffectation`, un par code, sur le comportement actuel ; la refonte ne se fait qu'une fois ces tests verts, et ils restent verts après. **Repli** : si ces tests montrent que la refonte dépasse une étape de taille M, on retombe sur (b) avec un test de parité, et le plan l'écrit. Les tests existants qui citent `validerAffectation` (`tests/integration/margeCapacite.test.js`, `generation.test.js`, `plagesReprises.test.js` et trois autres) sont un filet partiel, pas une couverture code par code.

Un CM déplacé propose de déplacer ses TD et TP placés au même créneau : le lot montre **une carte par séance**, jamais un déplacement groupé silencieux.

### 3.6 Comprendre

Au focus ou au survol d'un créneau impossible, et après tout refus : la raison (catalogue d'EDT-03), la ressource en cause, **une solution** (« la salle B14 est libre à 10 h 15 ») et un lien « Voir les créneaux possibles ». La raison est annoncée en `role="status"` (RI-52). Un créneau impossible peut être **posé quand même dans le lot** : la séance y est marquée en conflit ; « Appliquer » reste refusé tant qu'un bloquant demeure, sauf forçage (§ 3.8).

Le résultat d'une génération se lit de la même façon : chaque séance non placée porte sa raison (EDT-03), et le rapport donne l'écart au meilleur possible (P-91, marge de capacité de MOT-14) et l'écart au planning publié.

### 3.7 Corriger

- **Déplacer** : glisser (ordinateur, tablette) ; « toucher, puis toucher » (téléphone) ; au clavier : sélection, flèches avec le verdict à chaque pas, Entrée pour poser, Échap pour renoncer ; ou « Déplacer vers… » qui liste jour, heure et salle, **créneaux possibles en tête** (RI-50).
- **Placer** : la liste **« À placer (n) »**, visible tant que n > 0 (RI-57). On y tire une séance vers la grille, ou on choisit « Placer… ». **Une séance exige une date et un créneau** (`Affectation.js`) : il n'existe donc pas de séance « sans place » en base. La liste a **deux provenances**, gardées **différemment** [R, question 20] :
  1. **Des séances qui existent déjà au statut `a_reprogrammer`** (S19). Elles gardent leur date et leur créneau d'origine, n'occupent aucune ressource et se publient « reportée · date à venir ». **Rien de nouveau à enregistrer, mais deux natures, deux gestes** (relecture du 7 déc.) :
     - **avec une demande de report en cours** (celles qu'un report « plus tard » a mises là, `reportPlusTard.js`) : la séance appartient au **circuit du report**. La placer **n'est pas une carte du lot** : « Placer… » montre le verdict, puis appelle `reprogrammer` (la demande passe « à confirmer », **l'enseignant est prévenu et confirme ou propose un autre créneau**) ; la séance ne bouge qu'à sa confirmation, comme aujourd'hui. Écrire la séance par `enregistrerSeance` sauterait cette confirmation et laisserait la demande bloquée au statut « à reprogrammer » ;
     - **sans demande** (celles que le planificateur **retire de la grille** par un geste du studio) : le geste est une carte **`retirer`** du lot (§ 3.2) ; à « Appliquer », le serveur écrit le statut `a_reprogrammer` en gardant la date et le créneau d'origine (mêmes champs que `reportPlusTard.js`), **sans demande de report et sans notification** ; `reporterPlusTard(demande, user)` ne peut pas servir, il exige une demande en attente et il notifie et publie aussitôt. Une séance qui a une demande en cours (en attente, à confirmer ou à reprogrammer) **ne se retire pas** : refus avec « une demande de report est en cours, décidez-la d'abord ». Placer une séance retirée sans demande est une carte `placer` (statut `planifie` par `enregistrerSeance`, avec le verdict), appliquée avec le lot.
  2. **Des séances que la génération n'a pas pu placer** : elles **ne sont pas des lignes** (S20). Elles se **déduisent** du volume de chaque enseignement (heures prévues moins séances existantes), par une fonction de lecture ; la raison vient du catalogue d'EDT-03. Placer l'une d'elles **crée** une séance (carte de type `placer`). **Elles ne sont gardées nulle part** : on les recalcule à chaque ouverture, donc elles ne se périment pas.
  **Migrations** : **aucune pour « À placer »** ; la seule migration de la vision reste le verrou (question 9). Si le chef veut que les séances non placées soient **enregistrées** (par exemple pour les verrouiller, les commenter ou garder leur raison), il faut une table ou une date facultative : **une migration de plus**, à réserver auprès du coordinateur (question 20).
- **Verrouiller** : une séance verrouillée montre un cadenas, ne bouge ni à la main sans raison affichée, ni par la génération ni par l'assistant (RI-58). Nécessite un champ (question 9).
- **Réarranger autour** : à partir d'un déplacement refusé, le studio propose le **plus petit enchaînement** de déplacements qui le rend possible, **avant et après**, puis, **depuis le 12 déc.**, l'**insère dans le lot comme un groupe** : chaque modification porte sa raison et la marque « À vérifier », et la personne **garde, ajuste ou annule** (une à une ou tout le groupe) avant « Appliquer » (RI-54). Première version sans solveur (chaîne de profondeur 2 au plus, sur `validerAffectation`) ; ensuite, le noyau de MOT-14 derrière le même contrat.
- **Forcer** : conservé tel qu'aujourd'hui (S2) : droit `planning.forcer`, justification obligatoire, jamais pour un réarrangement proposé.

### 3.8 Confirmer

Le lot se confirme en **deux temps distincts** :

1. **Appliquer le lot** : réversible tant que rien n'est publié. Bouton « Appliquer 4 changements ». Pas de fenêtre « Êtes-vous sûr ? » (RI-07). Message de fin : « 4 séances déplacées. Annuler ce lot. » en `role="status"`.
2. **Publier** : irréversible pour les personnes prévenues. La fenêtre nomme l'objet et la conséquence (« Publier l'emploi du temps de la filière X, mars et avril : 12 séances changées, 9 enseignants et 214 étudiants prévenus, 0 conflit »), boutons « Publier » et « Garder en brouillon ». Enseignants et étudiants se comptent **séparément**.

Avec EDT-10, **Publier** devient, pour une **nouvelle version** (génération complète), « Demander la validation » ; la direction valide ou renvoie avec un motif ; ensuite seulement « Publier ».

### 3.9 Annuler

- **Dans la session** : Ctrl+Z, Ctrl+Maj+Z et deux boutons visibles, pas à pas, pour tout ce qui est dans le lot (RI-53). L'historique de la session se lit.
- **Après « Appliquer »** : « Annuler ce lot » (§ 3.3), avant publication.
- **Après publication** : on ne défait pas une publication ; on construit un nouveau lot et on publie. Pour une génération entière : « Restaurer » une version, qui existe (`VersionsGeneration.jsx`) mais n'a pas de chemin vers la publication contrôlée.

### 3.10 Générer, vu de l'utilisateur

Quatre temps dans la zone **Préparer** puis **Construire** :

| Temps | Ce que l'on voit | Existe |
|---|---|---|
| **Préparer** | une liste « Prêt à générer ? » : réglages cohérents (MOT-03), plages qui laissent assez de place (contrôle de place), surcharges par enseignant, groupe et salle (comptages), chaque ligne avec son lien de correction | Les contrôles existent côté serveur (`refus_valeurs`, `refus_place`, comptages) ; **aucun écran ne les montre avant le lancement** [F : `LancementGeneration.jsx` n'a que période et filières] |
| **Lancer** | période, filières, « garder les séances verrouillées » (coché), durée proposée selon la taille ; rien d'autre au premier niveau | partiel |
| **Suivre** | progression en trois étapes, durée écoulée, « Arrêter » (garde la meilleure solution) ; au-delà de 10 s, progression et « Arrêter » (RI-35) | existe (`AttenteGeneration.jsx`) |
| **Lire** | séances placées, non placées **avec raison**, écart au meilleur possible, **écart au publié**, bilan par contrainte ; bouton « Ouvrir dans le studio » qui charge le résultat comme lot et remplit « À placer » | à créer |

**Premier semestre** (rien de publié) : le résultat écrit l'emploi du temps de travail comme aujourd'hui, avec son snapshot ; aucune notification. **Emploi du temps déjà publié** : le résultat arrive sous forme de **lot**, avec son écart au publié, appliqué ou refusé (question 2). **Dès qu'un (filière, mois) de la période est publié, tout le résultat est un lot** ; l'appariement des anciennes et des nouvelles séances, la période qui mêle mois publiés et jamais publiés et le sort d'un résultat non appliqué sont réglés dans [le plan de la génération](generation-vue-utilisateur.md) (G6 à G8).

### 3.11 Contraintes : les quatre manques de l'onglet « Règles de génération » (MOT-13c)

| Manque dit par le chef | Conception | Dépend de |
|---|---|---|
| **Modifier une contrainte** | un bouton « Modifier » sur chaque ligne rouvre l'assistant **déjà rempli** ; en interne, un retrait et un ajout dans le **même brouillon**, montrés comme un seul changement « avant → après » (S6 : la contrainte reste immuable) | aucune route nouvelle [H : à confirmer au plan de MOT-13c] |
| **Voir celles qui commencent plus tard** | une section « À venir » sous la liste, triée par date de début (« À partir du 12 janvier »), avec « Modifier » et « Retirer » ; la route lit les versions appliquées dont la date d'effet est postérieure | une lecture serveur ; sans migration |
| **Voir leurs effets** | par contrainte : « touche N séances du planning actuel », liste des séances touchées, et pour la contrainte en cours de saisie un **aperçu avant d'ajouter** (le contrôle de place existant, plus le nombre de séances qui sortiraient de la règle) ; après un calcul, le bilan « respectée / non respectée N fois » | `bilanDesContraintes` est pure mais lit un problème de génération, pas des séances datées (S6, `bilan.js:141`) : une adaptation est à prévoir |
| **D'autres modèles** | **question 12** : à préciser avec le chef, avec des exemples | MOT-13c, moteur |

### 3.12 États

| État | Studio (grille) | Génération |
|---|---|---|
| **Première utilisation** | une phrase qui dit à quoi sert la page, trois exemples de gestes (déplacer, placer, générer), et « Choisir une vue » ; pas de visite guidée | « Préparez d'abord vos règles » avec lien vers Préparer si rien n'est prêt |
| **Chargement** | squelette de grille, `role="status"` ; au-delà de 1 s (RI-35) | progression et « Arrêter » |
| **Vide** | « Aucune séance cette semaine pour ce groupe » + action « Placer une séance » ou « Générer » | « Rien à générer : toutes les séances de la période sont placées » |
| **Erreur** | message qui dit quoi faire, « Réessayer », **le lot est gardé** (RI-32) | refus avec la raison du catalogue et le lien de correction |
| **Conflit** | marque d'alerte sur la carte, raison au focus ; le lot ne peut pas être appliqué tant qu'un bloquant reste, sauf forçage justifié | les conflits restants au résumé |
| **Planification impossible** | message nommé : « Aucun créneau compatible pour TP Java (groupe TP2, salles de type atelier). » + les trois solutions les plus utiles ; jamais « Aucune solution » | résumé d'écart au meilleur possible : « Au plus N séances sur M avec les salles actuelles » (N et M viennent du calcul) |
| **Données périmées** | « La semaine a changé depuis votre ouverture : 2 séances modifiées par une autre personne. Recharger. » ; le lot est rejoué contre les données fraîches | un seul calcul à la fois (S13) : « Une génération est en cours (lancée par X) » |

### 3.13 Libellés [R, à valider avec RI-24 à RI-26]

Verbes et objets, casse normale, mots de l'école :

| Où | Libellé |
|---|---|
| Barre | « Annuler » · « Refaire » · « Appliquer 4 changements » · « Publier » · « Plus » |
| Séance | « Déplacer vers… » · « Verrouiller » · « Changer de salle » · « Réarranger autour » · « Historique de la séance » |
| Liste | « À placer (3) » |
| État | « En construction » · « Validation demandée » · « Renvoyé » · « Validé » · « Publié » |

Le mot **brouillon** n'est jamais utilisé seul : on dit « changements non publiés ». Pas de « contrainte dure », pas de code (RI-24). Les textes passent par la traduction, **français, anglais et arabe** (RI-28).

### 3.14 Écrans étroits

Sous 700 px (RI-39) : **une colonne**. La grille devient une vue **jour** avec défilement entre les jours ; la liste « À placer » et le lot passent dans un tiroir ; « toucher, puis toucher » remplace le glisser (RI-40). Les cibles font 44 px. L'assistant s'ouvre en plein écran. À 200 % de zoom et à 320 px, rien ne se perd, sauf la grille de données, qui défile horizontalement (RI-23).

### 3.15 Commandes visibles : le plafond de 5 [R]

Classement par fréquence et importance, **à vérifier par cinq planificateurs** (étude 18, § 11). Un test chronométré le confirmera ; rien ici n'est mesuré.

| Commande | Fréquence [H] | Importance [H] | Place |
|---|---|---|---|
| Changer de vue (groupe, enseignant, salle) | chaque jour | sans elle, le travail s'arrête | **visible** (1) |
| Semaine précédente et suivante | chaque jour | idem | **visible** (navigation, ne compte pas dans le plafond : flèches) |
| Annuler / Refaire | chaque jour | filet de sécurité | **visible** (2) |
| Appliquer les changements | chaque jour | l'action principale (RI-01) | **visible** (3) |
| Publier | chaque semaine | termine la tâche | **visible** (4) |
| « À placer (n) » | tant que n > 0 | | **visible** (5), il s'efface quand n = 0 |
| Générer… | chaque semestre | | **Plus** et zone Préparer |
| Verrouiller, Réarranger autour, Échanger deux séances, Changer de salle, Historique, Imprimer et exporter, Comparer au publié | à la semaine ou plus rare | confort | **Plus**, clic droit, palette (Ctrl+K) |
| Assistant | chaque semaine [H] | confort | bouton de panneau, hors barre |

**Écarté ou caché par défaut** (justification) : **scénarios côte à côte** (P-96, aucune demande du chef, ajouterait un niveau) ; **réglage de densité** (étude 18, § 13 : une densité fixe par surface) ; **raccourcis d'une lettre** sans focus (WCAG 2.1.4) ; **couleurs réglables par l'utilisateur** (Untis les permet ; la charte fixe les couleurs) ; **suivi chiffré de l'usage des commandes** (étude 18, question 8 : non au départ) ; **vue « tous les campus » par défaut** (trop dense).

### 3.16 Grille de relecture d'écran (regles-interface.md, § 9), écran par écran

Chaque « non » s'explique ; les « à faire » sont des critères d'acceptation du § 5.

| Question de la grille | Studio (grille et lot) | Préparer et règles | Générer et résultat | Publier |
|---|---|---|---|---|
| 1. Une action principale | oui : « Appliquer » | oui : « Ajouter » ou « Enregistrer » | oui : « Générer » | oui : « Publier » |
| 2. Tout au clavier, focus visible | à faire (RI-17, RI-50) ; **un seul arrêt de tabulation** dans la grille | oui aujourd'hui (onglets) | oui | oui |
| 3. axe-core sans violation | à faire : aucun test sur la grille aujourd'hui (F14) | oui (existant) | à faire | à faire |
| 4. Nom accessible, pas la couleur seule | à faire : icône **et** mot pour les trois états | oui | à faire | oui |
| 5. Cibles | à faire : 44 px actions, 24 px cellules denses (F13) | à faire (« Retirer » en `small`) | à faire | oui |
| 6. Tout glisser a une autre voie | oui par conception (§ 3.7) | sans objet | sans objet | sans objet |
| 7. Annuler plutôt que confirmer | oui (§ 3.8, 3.9) ; seule la publication est confirmée | oui (brouillon + aperçu) | « Arrêter » garde la meilleure solution | oui : fenêtre qui nomme l'objet |
| 8. Quatre états | oui (§ 3.12) | existant | à créer | à créer |
| 9. Refus utile, saisie gardée | oui : raison, solution, lot gardé | existant | raison par séance non placée | résumé des conflits restants |
| 10. Mots de l'école, traduits | à faire : arabe absent (F12) | idem | idem | idem |
| 11. Attente > 1 s, > 10 s | oui | oui | oui (existant) | oui |
| 12. Marche sous 700 px, 200 % | oui (§ 3.14) | à vérifier | à vérifier | à vérifier |
| 13. Logique gauche/droite, `dir="rtl"` | à faire : `direction` de FullCalendar, RI-59 | à faire | à faire | à faire |
| 14. Mesures écrites dans la PR | verdict à 400 ms au 95e centile (RI-51) | — | durée de génération | — |

### 3.17 Accessibilité et droit

| Sujet | Critère | Nature |
|---|---|---|
| Déplacer sans glisser | WCAG 2.2, critère 2.5.7 (AA) | obligation sourcée (étude 18, § 3, RI-19) |
| Taille des cibles | 2.5.8 (24 px, AA) ; 44 px en bonne pratique (2.5.5 AAA, Apple, Android) | obligation à 24 px ; **bonne pratique** à 44 px, retenue par le chef |
| Raccourcis d'une touche | 2.1.4 | obligation sourcée (RI-11) |
| Messages d'état sans prendre le focus | 4.1.3 | obligation sourcée (RI-21) |
| Focus jamais masqué par un en-tête collant | 2.4.11 (AA, WCAG 2.2) | obligation sourcée (RI-16) |
| La couleur ne porte pas seule l'information | 1.4.1 | obligation sourcée (RI-20) |
| Redimensionnement et reflow | 1.4.4, 1.4.10 | obligation sourcée (RI-23) |
| Ne pas redemander une donnée déjà saisie | 3.3.7 | obligation sourcée (étude 18) |
| Données personnelles : noms et disponibilités des enseignants dans le jeu de données du navigateur et dans le journal | loi 09-08 (CNDP) | **bonne pratique** de minimisation proposée (le jeu de données ne contient que ce que le verdict utilise, sans coordonnées) ; **à soumettre à un avis juridique** : le niveau de détail du journal des changements et sa durée |
| Transfert vers un fournisseur d'IA (mode assistant) | loi 09-08 | traité dans IAG-02 ; **avis juridique requis** avant activation, comme l'indique ce plan |

## 4. Priorités

| Niveau | Contenu | Pourquoi |
|---|---|---|
| **Essentiel** (le pilote en a besoin) | verdict à trois états avec raison (EDT-03) ; déplacer à la souris, au clavier, au toucher ; lot et « Appliquer » sans publication ; annuler pas à pas ; « À placer » ; résumé avant publication ; modifier une contrainte et voir les futures (MOT-13c) ; arabe et droite à gauche ; tests d'accessibilité | P1 à P5, P8 |
| **Ensuite** | verrou de séance (migration) ; écart au publié et résultat de génération en lot ; contrôle « Prêt à générer ? » ; effets chiffrés des contraintes ; validation de la direction (EDT-10) ; assistant (IAG-02) ; réarrangement local sans solveur | P4, P6, P7 |
| **Différé** | réarrangement local par le noyau de MOT-14 ; scénarios côte à côte ; déplacement par un responsable de filière à portée restreinte au-delà du rôle 9 ; mesure d'usage des commandes ; autres modèles de contraintes (après la réponse à la question 12) | dépend de MOT-14 E4, ou n'est pas demandé |

## 5. Critères d'acceptation observables

Chaque critère se vérifie par un test ou un essai chronométré. Les seuils de temps sont ceux du chef (400 ms) ; les autres chiffres seront **fixés après la mesure** de l'étape 1.

1. Un planificateur déplace une séance **sans glisser** (clavier, puis un clic-puis-clic) et obtient le même lot qu'au glisser.
2. Pendant un glisser, chaque créneau affiche l'un des trois états avec icône et texte ; **au 95e centile** le verdict arrive en moins de 400 ms sur le profil lent d'EP-18 ; la mesure est écrite dans la PR.
3. Pour **chacun des codes bloquants** de `validerAffectation`, un créneau impossible affiche la raison du catalogue d'EDT-03, la ressource et une solution ; un test par code.
4. Déplacer 4 séances, puis appuyer sur Ctrl+Z trois fois : la grille montre 1 changement ; Ctrl+Maj+Z en rend un.
5. « Appliquer » écrit **sans notifier** : après l'application, aucune notification n'existe et **sur un mois publié, l'écran, l'agenda exporté et l'appel de l'enseignant montrent encore la version publiée** ; après « Publier », **une seule** notification par personne touchée, **enseignants compris**, avec la liste de **ses** changements (celui qui perd une séance est prévenu).
6. Un lot dont une séance est devenue impossible entre-temps est **refusé en bloc** (409), les autres séances restent inchangées, le lot est gardé.
7. Un réarrangement proposé n'est **jamais appliqué sans « Appliquer »** : refuser l'aperçu laisse toutes les séances en place.
8. Une séance verrouillée refuse un geste avec sa raison, et **une génération la laisse en place**.
9. Une carte de l'assistant et un déplacement à la main produisent la **même carte** (même format, même aperçu avant/après).
10. « Modifier » sur une contrainte rouvre l'assistant rempli ; l'aperçu montre un seul changement « avant → après » ; une contrainte datée du futur apparaît dans « À venir » avec sa date.
11. Pour une contrainte, l'écran affiche **le nombre de séances du planning actuel qu'elle touche** et la liste ; le nombre est celui d'un calcul rejouable en test.
12. Le résultat d'une génération donne, pour **chaque séance non placée, une raison du catalogue**, l'écart au meilleur possible et l'écart au publié.
13. En `dir="rtl"`, la semaine commence à droite et les flèches s'inversent ; capture en arabe, français et anglais sur la même grille.
14. axe-core ne trouve aucune violation sur le studio, l'écran Générer et les Règles, à 1 280 px et à 390 px.
15. Le studio tient à 320 px et à 200 % de zoom sans perte de contenu.
16. Chaque action a un nom accessible ; aucun `window.confirm` ; aucun texte en dur hors traduction dans le diff.
17. Un compte hors du rôle 9 reçoit **403** ; un objet hors portée, **404** ; les droits se lisent dans `matrice.js`, pas dans `requireAdmin`.
18. Le journal garde qui a appliqué un lot, qui a publié et qui a forcé, avec le numéro du lot.
19. **Hors du studio, rien ne change** (décision A) : depuis les écrans actuels, sur un mois publié, annuler, déplacer ou remplacer une séance la publie et prévient l'enseignant et les étudiants aussitôt ; **créer** une séance la publie aussitôt et les prévient (décision B) ; sur un mois jamais publié, comportement d'aujourd'hui. Un test par geste.
20. Une séance **retirée de la grille** par le studio passe « à reprogrammer » sans notification ni demande de report ; une séance « à reprogrammer » **avec demande** ne se place que par le circuit du report (confirmation de l'enseignant).

## 6. Risques, dépendances, questions ouvertes

### 6.1 Risques

| N° | Risque | Parade proposée |
|---|---|---|
| R1 | Le verdict du navigateur et `validerAffectation` **divergent** : le studio dit « libre », le serveur refuse | **un seul évaluateur** : un module pur partagé que `validerAffectation` appelle aussi (§ 3.5, option (a)) ; tests de caractérisation de `validerAffectation` **avant** la refonte ; repli sur un second module avec test de parité si la refonte dépasse une étape M ; le serveur garde le dernier mot et le studio sait afficher « le serveur a refusé : raison » |
| R2 | Le jeu de données de la semaine est trop gros pour la connexion lente d'EP-18 | mesurer à l'étape 1 ; ne charger que ce que le verdict lit ; au besoin, charger par vue |
| R3 | l'écriture d'une séance est suivie d'une publication et d'une notification immédiates (S2) : changer ce comportement touche les écrans actuels | le studio n'appelle pas `notifierChangementSeance` ; le contrôleur actuel **garde son comportement** pour annuler, déplacer et remplacer (décision A, 7 déc.) ; **seule la création sur un mois publié change** (décision B : publiée aussitôt, enseignant et étudiants prévenus). Un écran actuel qui touche une séance portant un changement du studio non publié la publierait telle qu'elle est : **question 30 au chef** |
| R4 | Deux générations ou une génération et un lot en même temps (S13) | le lot passe par le serveur sans la file de génération ; une génération en cours bloque « Appliquer » sur son périmètre |
| R5 | EDT-10 absente au moment du premier code du studio | le studio appelle un point unique « publier » ; EDT-10 y ajoute la demande et la validation sans changer l'écran |
| R6 | ADM-01 non branché (S11) : le studio naît avec les droits d'hier | le plan d'EDT-09 commence après le lot c2 d'ADM-01 (déjà décidé) |
| R7 | Aucune mesure de réoptimisation (S10) : le temps d'un réarrangement est inconnu | chaîne de profondeur 2 d'abord, mesurée ; le noyau ensuite |
| R8 | Plusieurs personnes du rôle 9 sur la même semaine | `updatedAt` par séance, refus 409 (même patron que `moteur/valeurs/concurrence.js`) |

### 6.2 Dépendances

| De | Sur | Nature |
|---|---|---|
| EDT-09 code | **lot c2 d'ADM-01** (droits branchés), **#391** (EDT-02a), **EDT-03** (catalogue de raisons) | décidé par le coordinateur, 6 déc. |
| Publication contrôlée | **EDT-10**, EDT-04 | le studio appelle un point « publier » |
| Réarrangement par le noyau | **MOT-14 E4** | différé |
| Raisons de refus par séance non placée | EDT-03, code des motifs de génération | EDT-03 d'abord |
| Assistant | **QJE-07**, **QJE-16**, IAG-02 | activation seulement |
| Arabe | **UIX-04** | le studio pose les propriétés logiques dès le départ |

### 6.3 Questions au chef

Chacune avec ma proposition. Aucun chiffre n'est supposé : les seuils de temps autres que 400 ms attendent la mesure.

**A. Les deux questions déjà posées par la mission**

| N° | Question | Proposition | Réponse du chef |
|---|---|---|---|
| 1 | **Un lot sur un emploi du temps pas encore validé (EDT-10), ou déjà publié** : que fait-il ? | **Pas encore publié** : « Appliquer » écrit sans condition dans l'emploi du temps de travail, aucune validation (**personne n'est touché, ni étudiant, ni enseignant**). **Déjà publié** : « Appliquer » écrit encore dans le travail ; **étudiants et enseignants continuent de voir la version publiée** (décision du chef, 7 déc.), qui ne change qu'à « Publier ». **Publier un lot sur un emploi du temps déjà publié** exige `planning.publier` ; il **n'exige pas** la validation de la direction, car l'avenant d'ADM-01 (A4) fait porter la validation sur **une version**. Une **nouvelle version** (génération complète) passe par la validation. Si le chef veut que tout changement d'un publié passe par la direction, EDT-10 doit le dire et le studio ajoute « Demander la validation » à chaque lot | **Acceptée (7 déc.)** : republier des corrections d'un emploi du temps déjà publié ne demande **pas** la validation de la direction ; **une nouvelle version la demande** (ADM-01, A4) |
| 2 | **Appliquer un lot : construction (portée du rôle 9, `planning.ecrire`) ou publication (portée école, `planning.publier`) ?** | **Construction** : appliquer demande `planning.ecrire` à la portée de **chaque séance du lot** (un compte à portée « filière » applique sur sa filière). **Publier** reste une action à portée école (A2). C'est cohérent avec § 3.3 : appliquer ne notifie personne | **Acceptée (7 déc.)** |

**B. Comportements**

| N° | Question | Proposition | Réponse du chef |
|---|---|---|---|
| 3 | **Génération sur un emploi du temps déjà publié** : le résultat remplace-t-il le travail comme aujourd'hui, ou arrive-t-il en lot ? | **En lot, avec l'écart au publié**, appliqué ou refusé. Pour un premier semestre (rien de publié), comme aujourd'hui | **Acceptée (7 déc.)** |
| 4 | **Le studio publie-t-il au passage d'une séance (décision du 21 oct.) ?** | **Non dans le studio** (décision du chef du 5 déc. : brouillon publié d'un coup). L'ancienne boîte de dialogue de la liste des séances **garde** son comportement jusqu'à nouvel ordre ; le chef dira s'il faut l'aligner | **Acceptée (7 déc.)**, **confirmée par la décision A (7 déc.)** : hors du studio, rien ne change ; la seule exception est la création sur un mois publié (question 22) |
| 5 | **Déplacer « cette séance » ou aussi « les suivantes de même motif » ?** | cette séance seulement au départ ; « et les suivantes » ensuite (la semaine type est recopiée, il n'y a pas d'entité « série » ; [F] `backend/models/Affectation.js:28`) | **Acceptée (7 déc.)** |
| 6 | **Un CM déplacé : ses TD et TP suivent-ils ?** | le lot propose une carte par séance des descendants placées au même créneau, jamais en silence | **Acceptée (7 déc.)** |
| 7 | **Forçage dans le studio** | conservé : `planning.forcer`, justification obligatoire, jamais sur un réarrangement proposé | **Acceptée (7 déc.)** |
| 8 | **Quel droit pour demander un réarrangement local ou l'assistant ?** | `planning.ecrire` (comme appliquer) ; l'assistant exige en plus l'activation par l'école (QJE-16) | **Acceptée (7 déc.)** |

**C. Données et schéma**

| N° | Question | Proposition | Réponse du chef |
|---|---|---|---|
| 9 | **Verrou d'une séance** : un champ sur la séance (migration), ou un verrou déduit | **un champ booléen sur `Affectations` avec qui l'a posé et quand** (migration à réserver auprès du coordinateur) : un verrou déduit des séances qui reviennent deux fois (S4) change à chaque génération, ce qui est l'inverse d'un verrou. C'est **le seul changement de schéma** de la vision | **Acceptée (7 déc.)** |
| 10 | **Historique** : l'action `HistoriqueAffectation` ne distingue pas « lot du studio » | **sans migration** : le `commentaire` porte `studio:lot-<identifiant>` ; la route de lecture reste désactivée | **Acceptée (7 déc.)** |
| 11 | **Concurrence** : jeu de données périmé et séance changée par une autre personne | numéro de version du jeu de données ; `updatedAt` par séance ; 409 en bloc à l'application | **Acceptée (7 déc.)** |

**D. Contraintes (MOT-13c)**

| N° | Question | Proposition | Réponse du chef |
|---|---|---|---|
| 12 | **« D'autres modèles » : quelles règles votre école ne peut-elle pas dire aujourd'hui ?** Six modèles couvrent 22 des 134 règles du catalogue (S7). Des candidats, **à confirmer ou écarter** (ce sont des exemples, pas des demandes connues) : (a) un enseignant a au plus **N jours de cours** par semaine ; (b) une **pause de midi d'au moins une heure** pour un groupe ; (c) **pas de trou** de plus de N heures dans la journée d'un groupe ; (d) un TP vient **après** le CM du même cours dans la semaine ; (e) un cours a toujours **la même salle** ; (f) un enseignant vacataire est **regroupé sur deux jours** ; (g) deux enseignants ne sont **jamais absents le même jour** ; (h) **un type de salle réservé** à une matière | dire lesquels comptent pour le pilote, et **en retenir trois au plus** pour une première série. Les examens et le matériel sont déjà MOT-11, étape 7 | **Ouverte** |
| 13 | **Une contrainte « à venir » se modifie-t-elle librement ?** | oui : tant que la version n'est pas appliquée, modifier = changer le brouillon ; après application, nouvelle version à nouvelle date d'effet | **Acceptée (7 déc.)** |
| 14 | **Effet d'une contrainte : jusqu'où ?** | le nombre et la liste de séances **du planning actuel** qu'elle touche, calculés sans le solveur. Le **bilan après calcul** vient du moteur et attend MOT-04 | **Acceptée (7 déc.)** |

**E. Interface**

| N° | Question | Proposition | Réponse du chef |
|---|---|---|---|
| 15 | **Où est le studio dans le menu ?** | une entrée « Planification » avec Préparer, Construire, Publier ; la liste des séances et la page Conflits restent, avec un lien vers le studio | **Acceptée (7 déc.)** |
| 16 | **Qui recrute les cinq planificateurs du test, et sur quelles tâches ?** | le chef, parmi les écoles contactées, sur données fictives (étude 18, question 11) ; tâches : déplacer, trouver une salle, remplacer un enseignant absent, placer ce qui reste, publier | **Ouverte** |
| 17 | **Chiffres en arabe** (étude 18, question 10, restée ouverte) | chiffres occidentaux (0-9) ; à confirmer | **Acceptée (7 déc.)** |
| 18 | **Appel, agenda exporté, mobile : que montrent-ils entre « Appliquer » et « Publier » ?** | **mois publié** : tout suit la version publiée, **appel compris** ; **mois jamais publié** : séances de travail (§ 3.3) | **Décidée (7 déc.)** : sur un mois publié, l'enseignant voit le publié et l'appel le suit ; sur un mois jamais publié, rien ne change |
| 19 | **Enseignant sur un mois jamais publié** | **il voit les séances de travail et fait l'appel dessus**, comme aujourd'hui ; pas d'écran « pas encore publié » (ma proposition précédente est retirée) | **Décidée (7 déc.)** : remplace ma proposition |
| 20 | **Séances non placées par une génération : déduites ou enregistrées ?** (voir § 3.7) | **déduites** du volume de chaque enseignement, sans table ni migration, raison d'EDT-03 ; les séances `a_reprogrammer` existent déjà. Enregistrer les non-placées demanderait une migration de plus | **Acceptée (7 déc.)** |
| 21 | **Comment un lot se rattache à une publication par classe et par mois** | **calculé, jamais stocké** : l'écart avec les lignes publiées donne les **(filière, mois)** ; « Publier » les liste, tout coché, **sans case par classe** ; une seule notification par enseignant et par action (§ 3.3) | **Acceptée (7 déc.)**, avec la correction : par filière et par mois |
| 22 | **Créer une séance sur un mois publié : l'enseignant est-il prévenu à la création ?** (S22) | ~~non : la publication le prévient~~ **écartée**. **Depuis l'écran actuel, la séance est publiée aussitôt, l'enseignant et les étudiants sont prévenus** ; sur un mois jamais publié, rien ne change ; **dans le studio**, la séance attend « Publier » | **Décidée (7 déc., décision B)** : publiée aussitôt, enseignant et étudiants prévenus |
| 23 | **La revue des lectures d'une séance par un enseignant (§ 3.3) est-elle la bonne liste ?** | sept lectures changent ; statistiques, suivi, imprévus, report et occupation de salles gardent le travail ; la liste se complète au code, avec un test par lecture | |
| 29 | **Une séance déplacée dans le studio d'un mois publié vers un mois jamais publié, ou l'inverse : quel mois décide ?** (§ 3.3) | **tant qu'elle a une ligne publiée, l'enseignant lit cette ligne** ; sans ligne, le mois actuel décide (publié : séance nouvelle, cachée ; jamais publié : travail). Le studio prévient à l'application quand une séance passe d'un mois non publié à un mois publié, et le résumé de publication lie les deux mois d'un déplacement | |
| 30 | **Un geste depuis un écran actuel (liste des séances, report, imprévu) sur une séance qui porte un changement du studio appliqué mais non publié : que fait-il ?** `publierSeance` écrit la séance telle qu'elle est en travail : le geste publierait en passant le changement du studio. Aucune décision ne couvre ce cas | **refuser le geste**, avec la raison : « Cette séance a un changement du studio non publié : publiez-le ou modifiez-la dans le studio » et un lien vers le studio. Autre choix : **publier l'état de travail** (changement du studio compris), le message disant l'état complet. Un troisième (publier seulement le geste, sur la ligne publiée) est écarté : il faudrait recomposer une ligne qui n'a jamais existé en travail | |

### 6.4 Ce que la vision ne tranche pas

Le **moteur** (MOT-14) : le contrat attendu est décrit au plan d'EDT-09 (B) ; la mesure de latence et le choix du noyau pour le réarrangement ne sont pas faits. **Les demandes de cours** et l'affectation aux options (VSC-12, VSC-07, MOT-06) restent après le pilote. **EDT-03** : le studio lit son catalogue ; s'il change, le studio suit. **La publication** (EDT-04, EDT-10) garde son découpage par classe et par mois ; la vision ne le change pas, elle ajoute à son résumé les enseignants prévenus.

## 7. Découpage en plans et en étapes

**Chaque plan a un propriétaire de fichiers.** Les numéros des fonctions nouvelles sont donnés par le coordinateur. Les étapes sont de taille M au plus.

| Plan | Contenu | Étapes | Dépend de |
|---|---|---|---|
| **EDT-09** (B, repris) | le studio : grille, verdict, lot, annuler, À placer, verrou, réarrangement | E1 mesure et contrat des données ; E2 verdict à trois états et raisons ; **E9 lectures de l'enseignant et notification à la publication (numérotée 9 pour garder les références, mais livrée avant E3)** ; E3 glisser, lot, « Appliquer » sans publication ; E4 clavier, « Déplacer vers… », toucher ; E5 « À placer » et verrou ; E6 historique, annulation d'un lot ; E7 réarrangement local sans solveur ; E8 noyau (MOT-14 E4) | ADM-01 c2, EDT-03, #391 |
| **MOT-13c** (C) | modifier, voir les futures, voir les effets, nouveaux modèles | c1 modifier et « À venir » (écran, une lecture serveur) ; c2 effets chiffrés ; c3 nouveaux modèles (après la question 12) | aucune route nouvelle pour c1 [H] |
| **Génération vue de l'utilisateur** (nouveau, numéro à donner) | contrôle « Prêt à générer ? », résultat en lot, écart au publié, ouverture dans le studio | G1 contrôle avant calcul ; G2 résultat avec raisons et écart au meilleur possible ; G3 résultat en lot et écart au publié | EDT-03 ; EDT-09 E9, E3 et E5 pour G3. **Plan écrit après le visa : [generation-vue-utilisateur.md](generation-vue-utilisateur.md)**, à valider par le chef |
| **EDT-10** (existant) | demande, validation, renvoi, publication, journal | inchangé ; le studio appelle son point « publier » | ADM-01 c2 |
| **IAG-02** (D, complété) | panneau d'assistant ; cartes du même format | selon son plan | EDT-09 E3 ; QJE-07 et QJE-16 pour l'activation |

### Ordre

1. **Avant tout code** : le chef valide cette vision ; je retouche B, C et D, puis j'écris le plan de la génération ; ADM-01 c2, #391 et EDT-03 fusionnent (décision du 6 déc.).
2. **E1 d'EDT-09** : mesurer le verdict, écrire le contrat des données du navigateur, fixer les seuils. Aucun chiffre avant cette mesure.
3. **MOT-13c c1** en parallèle : il ne touche ni le studio ni le moteur.
4. **E2 d'EDT-09, puis E9** (lectures de l'enseignant et notification à la publication) : **E9 précède E3**, pas seulement E6. Sans elle, « Appliquer » écrirait sans notifier alors que l'enseignant lit encore le travail : son emploi du temps et son appel changeraient sans qu'il en soit prévenu. E9 ne dépend pas du verdict : elle peut avancer pendant E2.
5. **E3 et E4** d'EDT-09, puis **G1 et G2**.
6. **E5 et E6**, **G3**, **EDT-10**.
7. **IAG-02** une fois E3 faite ; **E7** ensuite ; **E8** quand MOT-14 E4 est fusionné.

### Le plan de la génération

Écrit le 7 déc., après le visa : [generation-vue-utilisateur.md](generation-vue-utilisateur.md) (trois étapes G1 à G3). Il dépend d'EDT-03, **qui n'est pas sur `main`**, et d'EDT-09 E3 et E5.

### Prochaine étape

Le chef répond aux questions 1 à 21 (les deux premières, puis 18 à 21, bloquent les plans B et D). Je retouche alors **B (EDT-09)**, **C (MOT-13c)** et **D (IAG-02)** pour y appliquer cette vision (enseignants et version publiée ; liste « À placer » ; droit de réarranger ; évaluateur unique ; carte à `objet` ; lien mort vers EDT-03), puis j'écris le **plan de la génération**.
