# ADM-01 · annexe : route → rôles admis

Annexe de [la conception d'ADM-01](adm-01-roles-habilitations.md) (§ 4.4). Relevé fait le 6 décembre 2026 sur `main` à `0d06663a` : chaque route montée dans `backend/app.js` (399 routes, 54 routeurs), avec ce qu'elle vérifie aujourd'hui et ce qu'elle admettra après ADM-01. Le relevé a été extrait des fichiers de routes par un script (intergiciels de chaque route et `router.use` en tête), puis complété à la main par les contrôles faits dans les contrôleurs et les services (§ 2.3 de la conception).

**Hors de cette table** : `authRoutes` (connexion, double authentification, sessions : tout compte, sur soi), `supervisionRoutes` (santé, sans compte), `integrationRoutes` (clé publique JWKS et jeton d'intégration), `oidcRoutes` (ClassQuiz, § 4.7), `historiqueAffectationRoutes` (non monté, `app.js` ligne 23).

## Légende

| Sigle | Rôle |
|---|---|
| SYS | 1 · administrateur système |
| DIR | 2 · direction |
| SCO | 3 · secrétariat et scolarité |
| PED | 4 · responsable pédagogique, quelle que soit sa portée |
| PED* | 4 · responsable pédagogique, **dans sa portée** : liste filtrée ; objet hors portée : 404 |
| PED-é | 4 · responsable pédagogique **à portée école** seulement ; une portée plus étroite reçoit 403 |
| SAL | 6 · responsable des salles |
| CPT | 7 · comptabilité |
| ENS | 5 · enseignant (ses séances, ses classes, comme aujourd'hui) |
| ETU | 8 · étudiant |
| PLN, PLN*, PLN-é | 9 · responsable de planification ; mêmes règles de portée que PED, PED*, PED-é (réponse A2) |
| INT | 10 · intervenant : ses séances et leurs classes, comme ENS, sans écrire le cours (réponses A5 à A8) |
| OBS*, OBS-é | 11 · observateur, en **lecture seule**, dans sa portée (OBS*) ou à portée école seulement (OBS-é) ; jamais une donnée nominative d'étudiant (réponses A9 à A12) |
| VIE | 12 · vie scolaire, toute l'école (réponses A13, A14) |
| personnel | DIR, SCO, PED, PLN, SAL, VIE (lecture de l'emploi du temps et des appartenances, comme l'admin aujourd'hui) |
| connecté | tout compte connecté, comme aujourd'hui, observateur compris (V15) |

Un compte hors des rôles admis reçoit **403** ; un objet hors de sa portée ou de ses classes, **404** (réponses du chef, série 1). Un compte qui cumule des rôles est admis dès qu'un de ses rôles l'est. Un rôle dont la date de fin est passée (observateur) ne compte plus (§ 4.1 de la conception).

**Avenant du 6 déc. (douze rôles)** : 223 lignes réécrites d'après les réponses A1 à A15 et les points V9 à V19 de la conception (§ 3 bis). 84 lignes admettent le rôle 9, 119 l'intervenant, 20 l'observateur, 19 la vie scolaire ; 171 lignes appliquent une portée (PED, PLN ou OBS).

**Test** : chaque ligne R*n* a son cas dans le test de la matrice (`tests/integration/habilitations/routes.*.test.js`, conception § 8) : un rôle admis passe, un rôle non admis reçoit 403, et pour PED*, PLN* et OBS* un objet hors portée reçoit 404. Pour chaque ligne admise à OBS, le cas vérifie aussi que la réponse ne contient aucun nom d'étudiant. Le cas porte le numéro de la ligne.

### activite

| N° | Route | Aujourd'hui | Admis après ADM-01 | Portée, remarque |
|---|---|---|---|---|
| R1 | `GET /api/activites` | connecté (contrôle dans le service) | ENS, INT, ETU | personnel : liste vide, comme l'admin aujourd'hui |

### affectation

| N° | Route | Aujourd'hui | Admis après ADM-01 | Portée, remarque |
|---|---|---|---|---|
| R2 | `GET /api/affectations` | admin | PLN*, PED*, DIR, SCO, SAL, OBS* | PLN, PED, OBS : filtrée à la portée |
| R3 | `GET /api/affectations/enseignant/:id_enseignant` | soi ou admin | soi, PLN*, PED*, DIR, SCO |  |
| R4 | `GET /api/affectations/groupe/:id_groupe` | personnel | personnel, ENS, INT | étudiant : 404, il lit les séances publiées (R101, R102) |
| R5 | `POST /api/affectations/verifier` | admin | PLN* | 404 hors portée ; forcer une règle : PLN-é |
| R6 | `GET /api/affectations/:id` | connecté (contrôle dans le service) | connecté (contrôle du contrôleur) | étudiant : 404, il lit les séances publiées (R101, R102) ; ENS : ses séances ; personnel |
| R7 | `POST /api/affectations` | admin | PLN* | 404 hors portée ; forcer une règle : PLN-é |
| R8 | `PUT /api/affectations/:id` | admin | PLN* | 404 hors portée ; forcer une règle : PLN-é |
| R9 | `PUT /api/affectations/:id/lien-visio` | enseignant, admin | ENS, INT (ses séances), PLN* |  |
| R10 | `DELETE /api/affectations/:id` | admin | PLN* | 404 hors portée ; forcer une règle : PLN-é |

### agenda

| N° | Route | Aujourd'hui | Admis après ADM-01 | Portée, remarque |
|---|---|---|---|---|
| R11 | `GET /api/agenda/abonnement` | connecté (contrôle dans le service) | connecté | contenu selon les rôles (ics.js) |
| R12 | `POST /api/agenda/abonnement/renouveler` | connecté (contrôle dans le service) | connecté | contenu selon les rôles (ics.js) |
| R13 | `POST /api/agenda/edt-mensuel/publier` | connecté (contrôle dans le service) | PLN* | aujourd'hui admin ou responsable de filière ; envoie l'emploi du temps déjà publié, sans validation en plus (A4) |
| R14 | `GET /api/agenda/edt-mensuel/etat` | connecté (contrôle dans le service) | PLN*, DIR |  |
| R15 | `GET /api/agenda/:fichier` | aucune (public ou lien signé) | lien signé | inchangé |

### annonce

| N° | Route | Aujourd'hui | Admis après ADM-01 | Portée, remarque |
|---|---|---|---|---|
| R16 | `GET /api/annonces` | connecté (contrôle dans le service) | destinataire, auteur | inchangé |
| R17 | `GET /api/annonces/cibles` | connecté (contrôle dans le service) | DIR, SCO (école) ; PED* ; ENS (ses groupes) | SYS : aucune sans rôle métier |
| R18 | `GET /api/annonces/envoyees` | connecté (contrôle dans le service) | auteur ; DIR, SCO : toutes | liste des siennes |
| R19 | `POST /api/annonces` | connecté (contrôle dans le service) | DIR, SCO (école) ; PED* ; ENS (ses groupes) | SYS : aucune sans rôle métier |
| R20 | `GET /api/annonces/:id` | connecté (contrôle dans le service) | destinataire, auteur | inchangé |
| R21 | `POST /api/annonces/:id/lue` | connecté (contrôle dans le service) | destinataire, auteur | inchangé |
| R22 | `GET /api/annonces/:id/lecteurs` | connecté (contrôle dans le service) | auteur, DIR, SCO | 404 pour un autre |
| R23 | `POST /api/annonces/:id/relancer` | connecté (contrôle dans le service) | auteur, DIR, SCO | 404 pour un autre |
| R24 | `PUT /api/annonces/:id/piece-jointe` | connecté (contrôle dans le service) | auteur, DIR, SCO | 404 pour un autre |
| R25 | `GET /api/annonces/:id/piece-jointe` | connecté (contrôle dans le service) | destinataire, auteur | inchangé |
| R26 | `DELETE /api/annonces/:id` | connecté (contrôle dans le service) | auteur, DIR, SCO | 404 pour un autre |

### appartenir

| N° | Route | Aujourd'hui | Admis après ADM-01 | Portée, remarque |
|---|---|---|---|---|
| R27 | `GET /api/appartenances` | admin | SCO, DIR, PED*, VIE |  |
| R28 | `POST /api/appartenances` | admin | SCO |  |
| R29 | `DELETE /api/appartenances/etudiant/:id_etudiant/groupe/:id_groupe` | admin | SCO |  |
| R30 | `GET /api/appartenances/etudiant/:id_etudiant` | soi ou personnel | soi, personnel, ENS, INT | personnel = DIR, SCO, PED, PLN, SAL, VIE |
| R31 | `GET /api/appartenances/groupe/:id_groupe` | admin | SCO, DIR, PED*, VIE |  |

### appelHorsLigne

| N° | Route | Aujourd'hui | Admis après ADM-01 | Portée, remarque |
|---|---|---|---|---|
| R32 | `GET /api/presences/seances/:id/hors-ligne/disponible` | connecté (contrôle dans le service) | ENS, INT (sa séance) | inchangé (MOB-08) |
| R33 | `POST /api/presences/seances/:id/hors-ligne/preparer` | connecté (contrôle dans le service) | ENS, INT (sa séance) | inchangé (MOB-08) |
| R34 | `POST /api/presences/seances/:id/hors-ligne/deverrouiller` | connecté (contrôle dans le service) | ENS, INT (sa séance) | inchangé (MOB-08) |
| R35 | `POST /api/presences/seances/:id/hors-ligne/envoyer` | connecté (contrôle dans le service) | ENS, INT (sa séance) | inchangé (MOB-08) |

### calendrier

| N° | Route | Aujourd'hui | Admis après ADM-01 | Portée, remarque |
|---|---|---|---|---|
| R36 | `GET /api/calendrier/annees` | connecté (contrôle dans le service) | connecté | inchangé |
| R37 | `POST /api/calendrier/annees` | admin | PLN-é |  |
| R38 | `PUT /api/calendrier/annees/:id` | admin | PLN-é |  |
| R39 | `DELETE /api/calendrier/annees/:id` | admin | PLN-é |  |
| R40 | `POST /api/calendrier/annees/:id/feries` | admin | PLN-é |  |
| R41 | `POST /api/calendrier/annees/:idAnnee/periodes` | admin | PLN-é |  |
| R42 | `PUT /api/calendrier/periodes/:id` | admin | PLN-é |  |
| R43 | `DELETE /api/calendrier/periodes/:id` | admin | PLN-é |  |

### campus

| N° | Route | Aujourd'hui | Admis après ADM-01 | Portée, remarque |
|---|---|---|---|---|
| R44 | `GET /api/campus` | connecté (contrôle dans le service) | connecté | inchangé |
| R45 | `GET /api/campus/trajets` | connecté (contrôle dans le service) | connecté | inchangé |
| R46 | `PUT /api/campus/trajets` | admin | SAL |  |
| R47 | `POST /api/campus` | admin | SAL |  |
| R48 | `PUT /api/campus/:id` | admin | SAL |  |
| R49 | `DELETE /api/campus/:id` | admin | SAL |  |

### composante

| N° | Route | Aujourd'hui | Admis après ADM-01 | Portée, remarque |
|---|---|---|---|---|
| R50 | `PUT /api/composantes/:id` | admin ou resp. filière ; + sa filière | PED*, SCO | PED : 404 hors portée |
| R51 | `DELETE /api/composantes/:id` | admin ou resp. filière ; + sa filière | PED*, SCO | PED : 404 hors portée |

### conflit

| N° | Route | Aujourd'hui | Admis après ADM-01 | Portée, remarque |
|---|---|---|---|---|
| R52 | `GET /api/conflits` | admin | PLN-é, DIR |  |
| R53 | `GET /api/conflits/non-resolus/liste` | admin | PLN-é, DIR |  |
| R54 | `GET /api/conflits/:id` | admin | PLN-é, DIR |  |
| R55 | `POST /api/conflits` | admin | PLN-é |  |
| R56 | `PUT /api/conflits/:id` | admin | PLN-é |  |
| R57 | `DELETE /api/conflits/:id` | admin | PLN-é |  |
| R58 | `POST /api/conflits/:id_conflit/affectation/:id_affectation` | admin | PLN-é |  |
| R59 | `DELETE /api/conflits/:id_conflit/affectation/:id_affectation` | admin | PLN-é |  |

### cours

| N° | Route | Aujourd'hui | Admis après ADM-01 | Portée, remarque |
|---|---|---|---|---|
| R60 | `GET /api/cours` | connecté (contrôle dans le service) | connecté | inchangé ; le contrôleur masque des champs à l'enseignant |
| R61 | `GET /api/cours/:id` | connecté (contrôle dans le service) | connecté | inchangé ; le contrôleur masque des champs à l'enseignant |
| R62 | `POST /api/cours` | + sa filière ; admin ou resp. filière, + sa filière | PED*, SCO | PED : 404 hors portée |
| R63 | `PUT /api/cours/:id` | + sa filière ; admin ou resp. filière, + sa filière | PED*, SCO | PED : 404 hors portée |
| R64 | `DELETE /api/cours/:id` | + sa filière ; admin ou resp. filière, + sa filière | PED*, SCO | PED : 404 hors portée |
| R65 | `GET /api/cours/:idCours/composantes` | connecté (contrôle dans le service) | connecté | inchangé ; le contrôleur masque des champs à l'enseignant |
| R66 | `POST /api/cours/:idCours/composantes` | + sa filière ; admin ou resp. filière, + sa filière | PED*, SCO | PED : 404 hors portée |

### creneau

| N° | Route | Aujourd'hui | Admis après ADM-01 | Portée, remarque |
|---|---|---|---|---|
| R67 | `GET /api/creneaux` | connecté (contrôle dans le service) | connecté | inchangé |
| R68 | `GET /api/creneaux/:id` | connecté (contrôle dans le service) | connecté | inchangé |
| R69 | `POST /api/creneaux` | admin | PLN-é |  |
| R70 | `PUT /api/creneaux/:id` | admin | PLN-é |  |
| R71 | `DELETE /api/creneaux/:id` | admin | PLN-é |  |

### demandeReport

| N° | Route | Aujourd'hui | Admis après ADM-01 | Portée, remarque |
|---|---|---|---|---|
| R72 | `GET /api/demandes-report` | admin | SCO, PLN-é |  |
| R73 | `GET /api/demandes-report/enseignant/:id_enseignant` | soi ou admin | soi, SCO, PLN-é |  |
| R74 | `GET /api/demandes-report/statut/:statut` | admin | SCO, PLN-é |  |
| R75 | `POST /api/demandes-report/propositions` | enseignant, admin | ENS, INT (ses séances), SCO |  |
| R76 | `GET /api/demandes-report/:id/propositions` | admin | SCO, PLN-é |  |
| R77 | `GET /api/demandes-report/:id` | connecté (contrôle dans le service) | auteur, SCO, PLN-é | 404 sinon |
| R78 | `POST /api/demandes-report` | enseignant, admin | ENS, INT (ses séances), SCO |  |
| R79 | `PUT /api/demandes-report/:id` | enseignant, admin | ENS, INT (ses séances), SCO |  |
| R80 | `DELETE /api/demandes-report/:id` | enseignant, admin | ENS, INT (ses séances), SCO |  |
| R81 | `PATCH /api/demandes-report/:id/traiter` | admin | SCO, PLN-é |  |
| R82 | `PATCH /api/demandes-report/:id/confirmer` | enseignant, admin | ENS, INT (ses séances), SCO |  |
| R83 | `PATCH /api/demandes-report/:id/plus-tard` | admin | SCO, PLN-é |  |
| R84 | `PATCH /api/demandes-report/:id/reprogrammer` | admin | SCO, PLN-é |  |

### devoir

| N° | Route | Aujourd'hui | Admis après ADM-01 | Portée, remarque |
|---|---|---|---|---|
| R85 | `GET /api/devoirs/quiz-disponibles` | connecté (contrôle dans le service) | ENS, PED* (lecture) | admin d'aujourd'hui → PED dans sa portée |
| R86 | `GET /api/devoirs` | connecté (contrôle dans le service) | ENS, PED* (lecture) | admin d'aujourd'hui → PED dans sa portée |
| R87 | `POST /api/devoirs` | connecté (contrôle dans le service) | ENS |  |
| R88 | `GET /api/devoirs/:id` | connecté (contrôle dans le service) | ENS, PED* (lecture) | admin d'aujourd'hui → PED dans sa portée |
| R89 | `POST /api/devoirs/:id/rendu` | connecté (contrôle dans le service) | ETU | inchangé |
| R90 | `GET /api/devoirs/:id/resultats` | connecté (contrôle dans le service) | ENS, PED* (lecture) | admin d'aujourd'hui → PED dans sa portée |
| R91 | `DELETE /api/devoirs/:id` | connecté (contrôle dans le service) | ENS |  |

### disponibilite

| N° | Route | Aujourd'hui | Admis après ADM-01 | Portée, remarque |
|---|---|---|---|---|
| R92 | `GET /api/disponibilites` | admin | PLN-é |  |
| R93 | `GET /api/disponibilites/enseignant/:id_enseignant` | enseignant, admin | ENS, INT (soi), PLN-é, PED* |  |
| R94 | `GET /api/disponibilites/enseignant/:id_enseignant/indisponibilites` | enseignant, admin | ENS, INT (soi), PLN-é, PED* |  |
| R95 | `GET /api/disponibilites/:id` | enseignant, admin | ENS, INT (soi), PLN-é, PED* |  |
| R96 | `POST /api/disponibilites` | enseignant, admin | ENS, INT (soi), PLN-é |  |
| R97 | `PUT /api/disponibilites/:id` | enseignant, admin | ENS, INT (soi), PLN-é |  |
| R98 | `DELETE /api/disponibilites/:id` | enseignant, admin | ENS, INT (soi), PLN-é |  |

### emploiDuTemps

| N° | Route | Aujourd'hui | Admis après ADM-01 | Portée, remarque |
|---|---|---|---|---|
| R99 | `GET /api/emplois-du-temps/enseignant/:id` | soi ou admin | soi, personnel, OBS* |  |
| R100 | `GET /api/emplois-du-temps/groupe/:id` | personnel | personnel, ENS, INT, OBS* | étudiant : 404 ; OBS dans sa portée |
| R101 | `GET /api/emplois-du-temps/moi` | etudiant | ETU | inchangé |
| R102 | `GET /api/emplois-du-temps/groupe/:id/mensuel` | son groupe (étudiant) ou personnel | étudiant du groupe, personnel, ENS, INT, OBS* | inchangé pour l'étudiant ; OBS dans sa portée |
| R103 | `GET /api/emplois-du-temps/etudiant/:id` | personnel | personnel, ENS, INT | étudiant : 404, il lit R101 |
| R104 | `GET /api/emplois-du-temps/salle/:id` | connecté (contrôle dans le service) | connecté | étudiant : les horaires occupés seulement |
| R105 | `POST /api/emplois-du-temps/generer` | admin | PLN-é |  |

### enseignant

| N° | Route | Aujourd'hui | Admis après ADM-01 | Portée, remarque |
|---|---|---|---|---|
| R106 | `GET /api/enseignants` | enseignant, admin | ENS, INT, DIR, SCO, PED, PLN, SAL |  |
| R107 | `GET /api/enseignants/charges` | admin ou resp. filière | PED*, DIR | filtrée à la portée |
| R108 | `GET /api/enseignants/mes-classes` | enseignant | ENS, INT | inchangé |
| R109 | `GET /api/enseignants/:id` | soi ou admin | soi, DIR, SCO, PED |  |
| R110 | `GET /api/enseignants/:id/charge` | soi ou admin | soi, DIR, SCO, PED |  |
| R111 | `GET /api/enseignants/:id/competences` | enseignant, admin | ENS, DIR, PED |  |
| R112 | `PUT /api/enseignants/:id/competences` | admin | PED-é | fiche ; le compte et ses rôles restent à SYS |
| R113 | `GET /api/enseignants/:id/disponibilite` | admin ou resp. filière | PLN*, PED* |  |
| R114 | `POST /api/enseignants` | admin | PED-é | crée des comptes « enseignant » seulement |
| R115 | `PUT /api/enseignants/:id` | admin | PED-é | fiche ; le compte et ses rôles restent à SYS |
| R116 | `DELETE /api/enseignants/:id` | admin | PED-é | fiche ; le compte et ses rôles restent à SYS |
| R117 | `POST /api/enseignants/import` | admin | PED-é | crée des comptes « enseignant » seulement |

### enseignement

| N° | Route | Aujourd'hui | Admis après ADM-01 | Portée, remarque |
|---|---|---|---|---|
| R118 | `GET /api/enseignements` | admin ou resp. filière | PED*, DIR, OBS* | OBS : lecture, dans sa portée |
| R119 | `POST /api/enseignements/generer` | admin ou resp. filière ; + sa filière | PED* | 404 hors portée |
| R120 | `POST /api/enseignements/fusionner` | admin ou resp. filière ; + sa filière | PED* | 404 hors portée |
| R121 | `POST /api/enseignements/:id/scinder` | admin ou resp. filière ; + sa filière | PED* | 404 hors portée |
| R122 | `PUT /api/enseignements/:id` | admin ou resp. filière ; + sa filière | PED* | 404 hors portée |
| R123 | `DELETE /api/enseignements/:id` | admin ou resp. filière ; + sa filière | PED* | 404 hors portée |
| R124 | `GET /api/enseignements/:id/candidats` | admin ou resp. filière ; + sa filière | PED* | 404 hors portée |
| R125 | `POST /api/enseignements/:id/enseignants` | admin ou resp. filière ; + sa filière | PED* | 404 hors portée |
| R126 | `PUT /api/enseignements/:id/enseignants/:idUser` | admin ou resp. filière ; + sa filière | PED* | 404 hors portée |
| R127 | `DELETE /api/enseignements/:id/enseignants/:idUser` | admin ou resp. filière ; + sa filière | PED* | 404 hors portée |

### espaceCours

| N° | Route | Aujourd'hui | Admis après ADM-01 | Portée, remarque |
|---|---|---|---|---|
| R128 | `GET /api/classes/:idCours/:idGroupe/supports` | connecté (contrôle dans le service) | ENS, INT affectés, PED*, DIR, OBS* ; ETU de la classe | OBS : lecture, dans sa portée |
| R129 | `POST /api/classes/:idCours/:idGroupe/sections` | connecté (contrôle dans le service) | ENS affecté (auteur), PED* | modération par PED dans sa portée ; 404 hors classe |
| R130 | `PUT /api/classes/:idCours/:idGroupe/sections/ordre` | connecté (contrôle dans le service) | ENS affecté (auteur), PED* | modération par PED dans sa portée ; 404 hors classe |
| R131 | `POST /api/classes/:idCours/:idGroupe/fichiers` | connecté (contrôle dans le service) | ENS affecté (auteur), PED* | modération par PED dans sa portée ; 404 hors classe |
| R132 | `POST /api/classes/:idCours/:idGroupe/liens` | connecté (contrôle dans le service) | ENS affecté (auteur), PED* | modération par PED dans sa portée ; 404 hors classe |
| R133 | `GET /api/classes/:idCours/:idGroupe/bibliotheque` | connecté (contrôle dans le service) | ENS, INT affectés, PED*, DIR, OBS* ; ETU de la classe | OBS : lecture, dans sa portée |
| R134 | `POST /api/classes/:idCours/:idGroupe/bibliotheque` | connecté (contrôle dans le service) | ENS affecté (auteur), PED* | modération par PED dans sa portée ; 404 hors classe |
| R135 | `GET /api/classes/:idCours/:idGroupe/appels` | connecté (contrôle dans le service) | ENS, INT affectés, PED*, DIR, VIE | assiduité de la classe : VIE en lecture (A14) |
| R136 | `GET /api/classes/:idCours/:idGroupe/eleves` | connecté (contrôle dans le service) | ENS, INT affectés, PED*, DIR, VIE | 404 hors classe |
| R137 | `GET /api/classes/:idCours/:idGroupe/presences.csv` | connecté (contrôle dans le service) | ENS, INT affectés, PED*, DIR, VIE | assiduité de la classe : VIE en lecture (A14) |
| R138 | `PUT /api/sections-cours/:id` | connecté (contrôle dans le service) | ENS affecté (auteur), PED* | modération par PED dans sa portée ; 404 hors classe |
| R139 | `DELETE /api/sections-cours/:id` | connecté (contrôle dans le service) | ENS affecté (auteur), PED* | modération par PED dans sa portée ; 404 hors classe |
| R140 | `POST /api/sections-cours/:id/fichiers` | connecté (contrôle dans le service) | ENS affecté (auteur), PED* | modération par PED dans sa portée ; 404 hors classe |
| R141 | `POST /api/sections-cours/:id/liens` | connecté (contrôle dans le service) | ENS affecté (auteur), PED* | modération par PED dans sa portée ; 404 hors classe |
| R142 | `POST /api/sections-cours/:id/bibliotheque` | connecté (contrôle dans le service) | ENS affecté (auteur), PED* | modération par PED dans sa portée ; 404 hors classe |
| R143 | `PUT /api/supports-cours/:id` | connecté (contrôle dans le service) | ENS affecté (auteur), PED* | modération par PED dans sa portée ; 404 hors classe |
| R144 | `DELETE /api/supports-cours/:id` | connecté (contrôle dans le service) | ENS affecté (auteur), PED* | modération par PED dans sa portée ; 404 hors classe |
| R145 | `POST /api/supports-cours/:id/publier` | connecté (contrôle dans le service) | ENS affecté (auteur), PED* | modération par PED dans sa portée ; 404 hors classe |
| R146 | `GET /api/supports-cours/:id/ouvrir` | connecté (contrôle dans le service) | ENS, INT affectés, PED*, DIR, OBS* ; ETU de la classe | OBS : lecture, dans sa portée |
| R147 | `GET /api/etudiant/cours` | connecté (contrôle dans le service) | ETU | inchangé |

### etablissement

| N° | Route | Aujourd'hui | Admis après ADM-01 | Portée, remarque |
|---|---|---|---|---|
| R148 | `GET /api/etablissement` | aucune (public ou lien signé) | public | inchangé (page de connexion) |
| R149 | `GET /api/etablissement/logo` | aucune (public ou lien signé) | public | inchangé (page de connexion) |
| R150 | `GET /api/etablissement/configuration` | admin | SYS, DIR | DIR en lecture |
| R151 | `PUT /api/etablissement` | admin | SYS | identité de l'école |
| R152 | `PUT /api/etablissement/logo` | admin | SYS | identité de l'école |
| R153 | `DELETE /api/etablissement/logo` | admin | SYS | identité de l'école |

### etudiant

| N° | Route | Aujourd'hui | Admis après ADM-01 | Portée, remarque |
|---|---|---|---|---|
| R154 | `GET /api/etudiants` | admin | SCO, DIR, PED*, VIE | PED : filtrée à la portée |
| R155 | `GET /api/etudiants/:id` | soi ou admin | soi, SCO, DIR, PED*, VIE | PED : 404 hors portée |
| R156 | `POST /api/etudiants` | admin | SCO | crée des comptes « étudiant » seulement |
| R157 | `PUT /api/etudiants/:id` | admin | SCO | crée des comptes « étudiant » seulement |
| R158 | `DELETE /api/etudiants/:id` | admin | SCO | crée des comptes « étudiant » seulement |
| R159 | `POST /api/etudiants/import` | admin | SCO | crée des comptes « étudiant » seulement |
| R160 | `POST /api/etudiants/sync-groupes` | admin | SCO | crée des comptes « étudiant » seulement |

### evenement

| N° | Route | Aujourd'hui | Admis après ADM-01 | Portée, remarque |
|---|---|---|---|---|
| R161 | `GET /api/evenements` | connecté (contrôle dans le service) | connecté | inchangé |
| R162 | `GET /api/evenements/:id` | connecté (contrôle dans le service) | connecté | inchangé |
| R163 | `POST /api/evenements` | admin | PLN-é |  |
| R164 | `PUT /api/evenements/:id` | admin | PLN-é |  |
| R165 | `PATCH /api/evenements/:id/confirmer` | admin | PLN-é |  |
| R166 | `DELETE /api/evenements/:id` | admin | PLN-é |  |

### examen

| N° | Route | Aujourd'hui | Admis après ADM-01 | Portée, remarque |
|---|---|---|---|---|
| R167 | `GET /api/examens/mes-surveillances` | admin | personnel désigné surveillant | aujourd'hui « admin » |
| R168 | `GET /api/examens/mes-examens` | etudiant | ETU | inchangé |
| R169 | `GET /api/examens/surveillances/charge` | admin | PLN-é, DIR, SCO |  |
| R170 | `GET /api/examens` | admin | PLN-é, DIR, SCO |  |
| R171 | `POST /api/examens/verifier` | admin | PLN-é |  |
| R172 | `POST /api/examens` | admin | PLN-é |  |
| R173 | `GET /api/examens/:id` | admin | PLN-é, DIR, SCO |  |
| R174 | `PUT /api/examens/:id` | admin | PLN-é |  |
| R175 | `DELETE /api/examens/:id` | admin | PLN-é |  |
| R176 | `POST /api/examens/:id/surveillants/auto` | admin | PLN-é |  |
| R177 | `PUT /api/examens/:id/surveillants` | admin | PLN-é |  |
| R178 | `PATCH /api/examens/:id/publier` | admin | PLN-é |  |

### filiere

| N° | Route | Aujourd'hui | Admis après ADM-01 | Portée, remarque |
|---|---|---|---|---|
| R179 | `GET /api/filieres/:id/responsables` | connecté (contrôle dans le service) | connecté | inchangé : noms du référentiel |
| R180 | `POST /api/filieres/:id/responsables` | admin | SYS | donne le rôle PED à portée filière (écrit dans les nouvelles tables) |
| R181 | `DELETE /api/filieres/:id/responsables/:idUser` | admin | SYS | donne le rôle PED à portée filière (écrit dans les nouvelles tables) |
| R182 | `GET /api/filieres` | connecté (contrôle dans le service) | connecté | inchangé : noms du référentiel |
| R183 | `GET /api/filieres/:id` | connecté (contrôle dans le service) | connecté | inchangé : noms du référentiel |
| R184 | `POST /api/filieres` | admin | PED-é |  |
| R185 | `PUT /api/filieres/:id` | admin | PED-é |  |
| R186 | `DELETE /api/filieres/:id` | admin | PED-é |  |

### generationAutomatique

| N° | Route | Aujourd'hui | Admis après ADM-01 | Portée, remarque |
|---|---|---|---|---|
| R187 | `POST /api/generation-automatique/generer` | admin | PLN-é |  |
| R188 | `GET /api/generation-automatique/sessions` | admin | PLN-é, DIR |  |
| R189 | `GET /api/generation-automatique/sessions/:id` | admin | PLN-é, DIR |  |
| R190 | `POST /api/generation-automatique/sessions/:id/arreter` | admin | PLN-é |  |
| R191 | `GET /api/generation-automatique/snapshots` | admin | PLN-é, DIR |  |
| R192 | `GET /api/generation-automatique/snapshots/:id` | admin | PLN-é, DIR |  |
| R193 | `POST /api/generation-automatique/snapshots/:id/activate` | admin | PLN-é | publier (`planning.publier`) : seulement une version validée par la direction (EDT-10, A4) |
| R194 | `POST /api/generation-automatique/snapshots/:id/rollback` | admin | PLN-é |  |

### groupe

| N° | Route | Aujourd'hui | Admis après ADM-01 | Portée, remarque |
|---|---|---|---|---|
| R195 | `GET /api/groupes` | connecté (contrôle dans le service) | connecté | inchangé : noms du référentiel |
| R196 | `GET /api/groupes/arbre` | connecté (contrôle dans le service) | connecté | inchangé : noms du référentiel |
| R197 | `GET /api/groupes/:id` | connecté (contrôle dans le service) | connecté | inchangé : noms du référentiel |
| R198 | `POST /api/groupes` | + sa filière ; admin ou resp. filière, + sa filière | PED*, SCO | PED : 404 hors portée |
| R199 | `PUT /api/groupes/:id` | + sa filière ; admin ou resp. filière, + sa filière | PED*, SCO | PED : 404 hors portée |
| R200 | `DELETE /api/groupes/:id` | + sa filière ; admin ou resp. filière, + sa filière | PED*, SCO | PED : 404 hors portée |

### imprevu

| N° | Route | Aujourd'hui | Admis après ADM-01 | Portée, remarque |
|---|---|---|---|---|
| R201 | `POST /api/imprevus/assistant/seances` | enseignant, admin | ENS, INT (soi), SCO, PLN-é |  |
| R202 | `POST /api/imprevus/assistant/reservations` | admin | SCO, SAL |  |
| R203 | `POST /api/imprevus/absences` | enseignant, admin | ENS, INT (soi), SCO, PLN-é |  |
| R204 | `GET /api/imprevus/seances/:id/remplacants` | admin | SCO, PLN-é |  |
| R205 | `POST /api/imprevus/seances/:id/remplacer` | admin | SCO, PLN-é |  |
| R206 | `POST /api/imprevus/salles/:id/reloger` | admin | SCO, PLN-é |  |
| R207 | `GET /api/imprevus/jour/:date` | admin | SCO, PLN-é |  |
| R208 | `POST /api/imprevus/jour/:date/annuler` | admin | SCO, PLN-é |  |

### jeux

| N° | Route | Aujourd'hui | Admis après ADM-01 | Portée, remarque |
|---|---|---|---|---|
| R209 | `GET /api/jeux` | étudiant ou enseignant | ENS, INT, ETU | inchangé |
| R210 | `GET /api/jeux/historique` | étudiant ou enseignant ; enseignant | ENS, INT, ETU | inchangé |
| R211 | `PUT /api/jeux/profil` | étudiant ou enseignant | ENS, INT, ETU | inchangé |
| R212 | `GET /api/jeux/:code/progression` | étudiant ou enseignant | ENS, INT, ETU | inchangé |
| R213 | `POST /api/jeux/:code/defis/:idDefi/reussite` | étudiant ou enseignant | ENS, INT, ETU | inchangé |
| R214 | `POST /api/jeux/:code/defis/:idDefi/essais` | étudiant ou enseignant | ENS, INT, ETU | inchangé |
| R215 | `POST /api/jeux/:code/defis/:idDefi/solution` | étudiant ou enseignant | ENS, INT, ETU | inchangé |
| R216 | `GET /api/jeux/:code/modules` | étudiant ou enseignant ; enseignant | ENS, INT, ETU | inchangé |
| R217 | `POST /api/jeux/:code/modules` | étudiant ou enseignant ; enseignant | ENS, INT, ETU | inchangé |
| R218 | `DELETE /api/jeux/:code/modules/:idCours` | étudiant ou enseignant ; enseignant | ENS, INT, ETU | inchangé |
| R219 | `GET /api/jeux/:code/modules/:idCours/suivi` | étudiant ou enseignant ; enseignant | ENS, INT, ETU | inchangé |

### journalSecurite

| N° | Route | Aujourd'hui | Admis après ADM-01 | Portée, remarque |
|---|---|---|---|---|
| R220 | `GET /api/journal-securite` | admin | SYS |  |
| R221 | `GET /api/journal-securite/evenements` | admin | SYS |  |

### moteurContraintes

| N° | Route | Aujourd'hui | Admis après ADM-01 | Portée, remarque |
|---|---|---|---|---|
| R222 | `GET /api/moteur/gabarits` | admin | DIR, PLN-é | lecture et vérification à blanc |
| R223 | `GET /api/moteur/contraintes` | admin | DIR, PLN-é | lecture et vérification à blanc |
| R224 | `GET /api/moteur/contraintes/profil` | admin | DIR, PLN-é | lecture et vérification à blanc |
| R225 | `POST /api/moteur/contraintes/verifier` | admin | DIR, PLN-é | lecture et vérification à blanc |

### moteurValeurs

| N° | Route | Aujourd'hui | Admis après ADM-01 | Portée, remarque |
|---|---|---|---|---|
| R226 | `GET /api/moteur/valeurs` | admin | DIR, PLN-é | lecture |
| R227 | `GET /api/moteur/reglages` | admin | DIR, PLN-é | lecture |
| R228 | `GET /api/moteur/versions` | admin | DIR, PLN-é | lecture |
| R229 | `GET /api/moteur/versions/:id` | admin | DIR, PLN-é | lecture |
| R230 | `POST /api/moteur/versions` | admin | DIR | appliquer, abandonner, annuler |
| R231 | `POST /api/moteur/versions/apercu` | admin | DIR, PLN-é | à blanc |
| R232 | `POST /api/moteur/versions/:id/appliquer` | admin | DIR | appliquer, abandonner, annuler |
| R233 | `POST /api/moteur/versions/:id/abandonner` | admin | DIR | appliquer, abandonner, annuler |
| R234 | `POST /api/moteur/versions/:id/annuler` | admin | DIR | appliquer, abandonner, annuler |

### notification

| N° | Route | Aujourd'hui | Admis après ADM-01 | Portée, remarque |
|---|---|---|---|---|
| R235 | `GET /api/notifications/user/:id_user` | soi ou admin | soi | l'admin ne lit plus celles des autres (moindre privilège) |
| R236 | `GET /api/notifications/user/:id_user/non-lues` | soi ou admin | soi | l'admin ne lit plus celles des autres (moindre privilège) |
| R237 | `PATCH /api/notifications/user/:id_user/tout-lire` | soi ou admin | soi | l'admin ne lit plus celles des autres (moindre privilège) |
| R238 | `GET /api/notifications/:id` | connecté (contrôle dans le service) | soi | l'admin ne lit plus celles des autres (moindre privilège) |
| R239 | `PATCH /api/notifications/:id/lire` | connecté (contrôle dans le service) | soi | l'admin ne lit plus celles des autres (moindre privilège) |
| R240 | `DELETE /api/notifications/:id` | connecté (contrôle dans le service) | soi | l'admin ne lit plus celles des autres (moindre privilège) |

### parametrePlanning

| N° | Route | Aujourd'hui | Admis après ADM-01 | Portée, remarque |
|---|---|---|---|---|
| R241 | `GET /api/parametres-planning` | admin | DIR, PLN-é | ancienne route (lecture) |
| R242 | `PUT /api/parametres-planning/:cle` | admin | DIR | ancienne route d'écriture (déjà refusée par ADM-02) |
| R243 | `DELETE /api/parametres-planning/:cle` | admin | DIR | ancienne route d'écriture (déjà refusée par ADM-02) |

### passation

| N° | Route | Aujourd'hui | Admis après ADM-01 | Portée, remarque |
|---|---|---|---|---|
| R244 | `POST /api/passations/rejoindre` | connecté (contrôle dans le service) | ETU (ENS, INT : relecture) | inchangé |
| R245 | `GET /api/passations/mes-tentatives` | connecté (contrôle dans le service) | ETU (ENS, INT : relecture) | inchangé |
| R246 | `POST /api/passations/sessions/:id/tentatives` | connecté (contrôle dans le service) | ETU (ENS, INT : relecture) | inchangé |
| R247 | `GET /api/passations/tentatives/:id` | connecté (contrôle dans le service) | ETU (ENS, INT : relecture) | inchangé |
| R248 | `PUT /api/passations/tentatives/:id/reponses/:idq` | connecté (contrôle dans le service) | ETU (ENS, INT : relecture) | inchangé |
| R249 | `POST /api/passations/tentatives/:id/rendre` | connecté (contrôle dans le service) | ETU (ENS, INT : relecture) | inchangé |
| R250 | `GET /api/passations/tentatives/:id/medias/:idMedia` | connecté (contrôle dans le service) | ETU (ENS, INT : relecture) | inchangé |

### preparation

| N° | Route | Aujourd'hui | Admis après ADM-01 | Portée, remarque |
|---|---|---|---|---|
| R251 | `GET /api/preparation` | admin ou resp. filière | PED*, DIR, OBS* | OBS : lecture, dans sa portée |
| R252 | `POST /api/preparation/relancer` | admin ou resp. filière ; + sa filière | PED* | 404 hors portée |

### presence

| N° | Route | Aujourd'hui | Admis après ADM-01 | Portée, remarque |
|---|---|---|---|---|
| R253 | `POST /api/presences/scanner` | connecté (contrôle dans le service) | ETU | inchangé |
| R254 | `GET /api/presences/miennes` | connecté (contrôle dans le service) | ETU | inchangé |
| R255 | `POST /api/presences/seances/:id/ouvrir` | connecté (contrôle dans le service) | ENS, INT (sa séance) | aujourd'hui aussi admin |
| R256 | `GET /api/presences/seances/:id/code` | connecté (contrôle dans le service) | ENS, INT (sa séance) | aujourd'hui aussi admin |
| R257 | `GET /api/presences/seances/:id` | connecté (contrôle dans le service) | ENS, INT (sa séance), VIE, PED* | corrections : admin d'aujourd'hui → VIE, et PED dans sa portée (A13) |
| R258 | `PUT /api/presences/seances/:id/etudiants/:idUser` | connecté (contrôle dans le service) | ENS, INT (sa séance), VIE, PED* | corrections : admin d'aujourd'hui → VIE, et PED dans sa portée (A13) |
| R259 | `POST /api/presences/seances/:id/fermer` | connecté (contrôle dans le service) | ENS, INT (sa séance) | aujourd'hui aussi admin |
| R260 | `GET /api/presences/seances/:id/apres-coup` | connecté (contrôle dans le service) | ENS, INT (sa séance), VIE, PED* | corrections : admin d'aujourd'hui → VIE, et PED dans sa portée (A13) |
| R261 | `POST /api/presences/seances/:id/apres-coup` | connecté (contrôle dans le service) | ENS, INT (sa séance), VIE, PED* | corrections : admin d'aujourd'hui → VIE, et PED dans sa portée (A13) |
| R262 | `POST /api/presences/seances/:id/verification` | connecté (contrôle dans le service) | ENS, INT (sa séance), VIE, PED* | corrections : admin d'aujourd'hui → VIE, et PED dans sa portée (A13) |
| R263 | `PUT /api/presences/seances/:id/verification/:idUser` | connecté (contrôle dans le service) | ENS, INT (sa séance), VIE, PED* | corrections : admin d'aujourd'hui → VIE, et PED dans sa portée (A13) |
| R264 | `GET /api/presences/signalements` | connecté (contrôle dans le service) | VIE | aujourd'hui « admin » ; SCO dans le plan visé, VIE depuis A13 |
| R265 | `GET /api/presences/etudiants/:idUser/telephone` | connecté (contrôle dans le service) | VIE | aujourd'hui « admin » ; SCO dans le plan visé, VIE depuis A13 |
| R266 | `DELETE /api/presences/etudiants/:idUser/telephone` | connecté (contrôle dans le service) | VIE | aujourd'hui « admin » ; SCO dans le plan visé, VIE depuis A13 |
| R267 | `POST /api/presences/telephone/demande` | connecté (contrôle dans le service) | ETU | inchangé |
| R268 | `GET /api/presences/telephone/demande` | connecté (contrôle dans le service) | ETU | inchangé |
| R269 | `GET /api/presences/demandes-telephone` | connecté (contrôle dans le service) | VIE | aujourd'hui « admin » ; SCO dans le plan visé, VIE depuis A13 |
| R270 | `POST /api/presences/demandes-telephone/:id/accepter` | connecté (contrôle dans le service) | VIE | aujourd'hui « admin » ; SCO dans le plan visé, VIE depuis A13 |
| R271 | `POST /api/presences/demandes-telephone/:id/refuser` | connecté (contrôle dans le service) | VIE | aujourd'hui « admin » ; SCO dans le plan visé, VIE depuis A13 |

### pushToken

| N° | Route | Aujourd'hui | Admis après ADM-01 | Portée, remarque |
|---|---|---|---|---|
| R272 | `POST /api/push-tokens` | connecté (contrôle dans le service) | connecté | inchangé |
| R273 | `DELETE /api/push-tokens/:token` | connecté (contrôle dans le service) | connecté | inchangé |

### quizDirect

| N° | Route | Aujourd'hui | Admis après ADM-01 | Portée, remarque |
|---|---|---|---|---|
| R274 | `POST /api/quiz-direct` | connecté (contrôle dans le service) | ENS, INT, ETU | inchangé |
| R275 | `GET /api/quiz-direct/:id` | connecté (contrôle dans le service) | ENS, INT, ETU | inchangé |
| R276 | `POST /api/quiz-direct/:id/${action}` | connecté (contrôle dans le service) | ENS, INT, ETU | inchangé |
| R277 | `POST /api/quiz-direct/:id/rejoindre` | connecté (contrôle dans le service) | ENS, INT, ETU | inchangé |
| R278 | `GET /api/quiz-direct/:id/joueur` | connecté (contrôle dans le service) | ENS, INT, ETU | inchangé |
| R279 | `POST /api/quiz-direct/:id/reponses` | connecté (contrôle dans le service) | ENS, INT, ETU | inchangé |
| R280 | `GET /api/quiz-direct/:id/medias/:idMedia` | connecté (contrôle dans le service) | ENS, INT, ETU | inchangé |

### quizIa

| N° | Route | Aujourd'hui | Admis après ADM-01 | Portée, remarque |
|---|---|---|---|---|
| R281 | `GET /api/quiz-ia/disponibilite` | enseignant | ENS | inchangé |
| R282 | `POST /api/quiz-ia/generations` | enseignant | ENS | inchangé |
| R283 | `GET /api/quiz-ia/generations` | enseignant | ENS | inchangé |
| R284 | `GET /api/quiz-ia/generations/:id` | enseignant | ENS | inchangé |
| R285 | `PUT /api/quiz-ia/generations/:id/questions` | enseignant | ENS | inchangé |
| R286 | `POST /api/quiz-ia/generations/:id/creer` | enseignant | ENS | inchangé |
| R287 | `POST /api/quiz-ia/generations/:id/questions/:index/regenerer` | enseignant | ENS | inchangé |

### quiz

| N° | Route | Aujourd'hui | Admis après ADM-01 | Portée, remarque |
|---|---|---|---|---|
| R288 | `GET /api/quiz/config` | connecté (contrôle dans le service) | ENS, INT, ETU | inchangé (sortie de ClassQuiz) |
| R289 | `POST /api/quiz/parties` | connecté (contrôle dans le service) | ENS, INT, ETU | inchangé (sortie de ClassQuiz) |
| R290 | `GET /api/quiz/parties/en-cours` | connecté (contrôle dans le service) | ENS, INT, ETU | inchangé (sortie de ClassQuiz) |
| R291 | `GET /api/quiz/parties/historique` | connecté (contrôle dans le service) | ENS, INT, ETU | inchangé (sortie de ClassQuiz) |
| R292 | `GET /api/quiz/parties/:id/resultats` | connecté (contrôle dans le service) | ENS, INT, ETU | inchangé (sortie de ClassQuiz) |
| R293 | `GET /api/quiz/mes-quiz/:id` | connecté (contrôle dans le service) | ENS, INT, ETU | inchangé (sortie de ClassQuiz) |
| R294 | `PUT /api/quiz/mes-quiz/:id` | connecté (contrôle dans le service) | ENS, INT, ETU | inchangé (sortie de ClassQuiz) |

### reservation

| N° | Route | Aujourd'hui | Admis après ADM-01 | Portée, remarque |
|---|---|---|---|---|
| R295 | `GET /api/reservations` | admin | SAL, DIR |  |
| R296 | `GET /api/reservations/:id` | admin | SAL, DIR |  |
| R297 | `POST /api/reservations/verifier` | admin | SAL | « examen » : SAL ou PED-é ; forcer : SAL |
| R298 | `POST /api/reservations` | admin | SAL | « examen » : SAL ou PED-é ; forcer : SAL |
| R299 | `PATCH /api/reservations/:id/valider` | admin | SAL | « examen » : SAL ou PED-é ; forcer : SAL |
| R300 | `PATCH /api/reservations/:id/refuser` | admin | SAL | « examen » : SAL ou PED-é ; forcer : SAL |
| R301 | `PATCH /api/reservations/:id/annuler` | admin | SAL | « examen » : SAL ou PED-é ; forcer : SAL |

### salle

| N° | Route | Aujourd'hui | Admis après ADM-01 | Portée, remarque |
|---|---|---|---|---|
| R302 | `GET /api/salles` | connecté (contrôle dans le service) | connecté | inchangé |
| R303 | `GET /api/salles/referentiel` | connecté (contrôle dans le service) | connecté | inchangé |
| R304 | `GET /api/salles/disponibles/liste` | connecté (contrôle dans le service) | connecté | inchangé |
| R305 | `POST /api/salles/import` | admin | SAL |  |
| R306 | `GET /api/salles/:id` | connecté (contrôle dans le service) | connecté | inchangé |
| R307 | `POST /api/salles` | admin | SAL |  |
| R308 | `PUT /api/salles/:id` | admin | SAL |  |
| R309 | `DELETE /api/salles/:id` | admin | SAL |  |

### service

| N° | Route | Aujourd'hui | Admis après ADM-01 | Portée, remarque |
|---|---|---|---|---|
| R310 | `GET /api/services/mes-services` | enseignant | ENS, INT | son service : le voir et y répondre (V14) |
| R311 | `PATCH /api/services/:id/reponse` | enseignant | ENS, INT | son service : le voir et y répondre (V14) |

### sessionJeu

| N° | Route | Aujourd'hui | Admis après ADM-01 | Portée, remarque |
|---|---|---|---|---|
| R312 | `POST /api/sessions-jeu` | connecté (contrôle dans le service) | ENS, INT, ETU | inchangé |
| R313 | `GET /api/sessions-jeu` | connecté (contrôle dans le service) | ENS, INT, ETU | inchangé |
| R314 | `POST /api/sessions-jeu/rejoindre` | connecté (contrôle dans le service) | ENS, INT, ETU | inchangé |
| R315 | `GET /api/sessions-jeu/:id` | connecté (contrôle dans le service) | ENS, INT, ETU | inchangé |
| R316 | `POST /api/sessions-jeu/:id/terminer` | connecté (contrôle dans le service) | ENS, INT, ETU | inchangé |
| R317 | `PUT /api/sessions-jeu/:id/defi` | connecté (contrôle dans le service) | ENS, INT, ETU | inchangé |
| R318 | `POST /api/sessions-jeu/:id/commandes` | connecté (contrôle dans le service) | ENS, INT, ETU | inchangé |
| R319 | `POST /api/sessions-jeu/:id/programme` | connecté (contrôle dans le service) | ENS, INT, ETU | inchangé |
| R320 | `DELETE /api/sessions-jeu/:id/propositions/:idp` | connecté (contrôle dans le service) | ENS, INT, ETU | inchangé |
| R321 | `GET /api/sessions-jeu/:id/tableau` | connecté (contrôle dans le service) | ENS, INT, ETU | inchangé |
| R322 | `POST /api/sessions-jeu/:id/propositions` | connecté (contrôle dans le service) | ENS, INT, ETU | inchangé |

### sondage

| N° | Route | Aujourd'hui | Admis après ADM-01 | Portée, remarque |
|---|---|---|---|---|
| R323 | `GET /api/classes/:idCours/:idGroupe/sondages` | connecté (contrôle dans le service) | ENS affecté, PED* ; ETU de la classe | 404 hors classe |
| R324 | `POST /api/classes/:idCours/:idGroupe/sondages` | connecté (contrôle dans le service) | ENS affecté, PED* | 404 hors classe |
| R325 | `POST /api/sondages/:id/reponse` | connecté (contrôle dans le service) | ETU de la classe | inchangé |
| R326 | `POST /api/sondages/:id/cloture` | connecté (contrôle dans le service) | ENS affecté, PED* | 404 hors classe |
| R327 | `PUT /api/sondages/:id/papier` | connecté (contrôle dans le service) | ENS affecté, PED* | 404 hors classe |
| R328 | `DELETE /api/sondages/:id` | connecté (contrôle dans le service) | ENS affecté, PED* | 404 hors classe |

### statistiques

| N° | Route | Aujourd'hui | Admis après ADM-01 | Portée, remarque |
|---|---|---|---|---|
| R329 | `GET /api/statistiques/salles/occupation` | admin | DIR, SAL, OBS-é | OBS : portée école seulement, statistique non filtrable (V15) |
| R330 | `GET /api/statistiques/salles/:id/occupation` | admin | DIR, SAL, OBS-é | OBS : portée école seulement, statistique non filtrable (V15) |
| R331 | `GET /api/statistiques/salles/frequence` | admin | DIR, SAL, OBS-é | OBS : portée école seulement, statistique non filtrable (V15) |
| R332 | `GET /api/statistiques/activite/heures-creuses` | admin | DIR, OBS-é | OBS : portée école seulement ; une réponse qui nomme un étudiant lui est fermée (V15, vérifié au lot c1) |
| R333 | `GET /api/statistiques/activite/pics` | admin | DIR, OBS-é | OBS : portée école seulement ; une réponse qui nomme un étudiant lui est fermée (V15, vérifié au lot c1) |
| R334 | `GET /api/statistiques/enseignants/charge` | admin | DIR, PED*, OBS-é | OBS : portée école seulement (V15) |
| R335 | `GET /api/statistiques/groupes/occupation` | admin | DIR, OBS-é | OBS : portée école seulement ; une réponse qui nomme un étudiant lui est fermée (V15, vérifié au lot c1) |
| R336 | `GET /api/statistiques/dashboard` | admin | DIR, OBS-é | OBS : portée école seulement ; une réponse qui nomme un étudiant lui est fermée (V15, vérifié au lot c1) |
| R337 | `GET /api/statistiques/kpis` | admin | DIR, OBS-é | OBS : portée école seulement ; une réponse qui nomme un étudiant lui est fermée (V15, vérifié au lot c1) |
| R338 | `GET /api/statistiques/usage` | admin | DIR, SYS | usage technique |
| R339 | `GET /api/statistiques/usage.csv` | admin | DIR, SYS | usage technique |

### studioQuiz

| N° | Route | Aujourd'hui | Admis après ADM-01 | Portée, remarque |
|---|---|---|---|---|
| R340 | `GET /api/studio-quiz/questionnaires` | enseignant | ENS, INT | inchangé |
| R341 | `POST /api/studio-quiz/questionnaires` | enseignant | ENS, INT | inchangé |
| R342 | `POST /api/studio-quiz/import` | enseignant | ENS, INT | inchangé |
| R343 | `GET /api/studio-quiz/questionnaires/:id` | enseignant | ENS, INT | inchangé |
| R344 | `PUT /api/studio-quiz/questionnaires/:id` | enseignant | ENS, INT | inchangé |
| R345 | `DELETE /api/studio-quiz/questionnaires/:id` | enseignant | ENS, INT | inchangé |
| R346 | `POST /api/studio-quiz/questionnaires/:id/dupliquer` | enseignant | ENS, INT | inchangé |
| R347 | `GET /api/studio-quiz/questionnaires/:id/export` | enseignant | ENS, INT | inchangé |
| R348 | `GET /api/studio-quiz/classquiz` | enseignant | ENS, INT | inchangé |
| R349 | `POST /api/studio-quiz/classquiz/importer` | enseignant | ENS, INT | inchangé |
| R350 | `POST /api/studio-quiz/questionnaires/:id/questions` | enseignant | ENS, INT | inchangé |
| R351 | `PUT /api/studio-quiz/questionnaires/:id/ordre` | enseignant | ENS, INT | inchangé |
| R352 | `PUT /api/studio-quiz/questions/:id` | enseignant | ENS, INT | inchangé |
| R353 | `DELETE /api/studio-quiz/questions/:id` | enseignant | ENS, INT | inchangé |
| R354 | `POST /api/studio-quiz/questions/:id/relue` | enseignant | ENS, INT | inchangé |
| R355 | `POST /api/studio-quiz/questions/:id/dupliquer` | enseignant | ENS, INT | inchangé |
| R356 | `GET /api/studio-quiz/medias` | enseignant | ENS, INT | inchangé |
| R357 | `POST /api/studio-quiz/medias/voix` | enseignant | ENS | service à quota (IA, voix, transcription) : pas pour l'intervenant (V14) |
| R358 | `POST /api/studio-quiz/medias` | enseignant | ENS, INT | inchangé |
| R359 | `GET /api/studio-quiz/medias/:id` | enseignant | ENS, INT | inchangé |
| R360 | `PUT /api/studio-quiz/medias/:id` | enseignant | ENS, INT | inchangé |
| R361 | `DELETE /api/studio-quiz/medias/:id` | enseignant | ENS, INT | inchangé |
| R362 | `GET /api/studio-quiz/medias/:id/contenu` | enseignant | ENS, INT | inchangé |
| R363 | `POST /api/studio-quiz/medias/:id/transcrire` | enseignant | ENS | service à quota (IA, voix, transcription) : pas pour l'intervenant (V14) |
| R364 | `GET /api/studio-quiz/ia` | enseignant | ENS | service à quota (IA, voix, transcription) : pas pour l'intervenant (V14) |
| R365 | `POST /api/studio-quiz/ia/generations` | enseignant | ENS | service à quota (IA, voix, transcription) : pas pour l'intervenant (V14) |
| R366 | `POST /api/studio-quiz/questions/:id/regenerer` | enseignant | ENS | service à quota (IA, voix, transcription) : pas pour l'intervenant (V14) |
| R367 | `POST /api/studio-quiz/questions/:id/illustrer` | enseignant | ENS | service à quota (IA, voix, transcription) : pas pour l'intervenant (V14) |
| R368 | `GET /api/studio-quiz/sessions` | enseignant | ENS, INT | inchangé |
| R369 | `POST /api/studio-quiz/questionnaires/:id/sessions` | enseignant | ENS, INT | inchangé |
| R370 | `PUT /api/studio-quiz/sessions/:id` | enseignant | ENS, INT | inchangé |
| R371 | `DELETE /api/studio-quiz/sessions/:id` | enseignant | ENS, INT | inchangé |
| R372 | `GET /api/studio-quiz/sessions/:id/resultats` | enseignant | ENS, INT | inchangé |
| R373 | `GET /api/studio-quiz/sessions/:id/resultats.csv` | enseignant | ENS, INT | inchangé |
| R374 | `GET /api/studio-quiz/copies/:id` | enseignant | ENS, INT | inchangé |
| R375 | `PUT /api/studio-quiz/copies/:id/questions/:idq/note` | enseignant | ENS, INT | inchangé |
| R376 | `GET /api/studio-quiz/sessions/:id/eleves` | enseignant | ENS, INT | inchangé |
| R377 | `POST /api/studio-quiz/sessions/:id/copies-saisies` | enseignant | ENS, INT | inchangé |
| R378 | `PUT /api/studio-quiz/copies/:id/saisie` | enseignant | ENS, INT | inchangé |

### suivi

| N° | Route | Aujourd'hui | Admis après ADM-01 | Portée, remarque |
|---|---|---|---|---|
| R379 | `POST /api/suivi/actualiser` | admin | PED* | filtré ou 404 hors portée |
| R380 | `GET /api/suivi/modules` | admin ou resp. filière | PED*, OBS* | OBS : heures réalisées, en lecture, dans sa portée |
| R381 | `GET /api/suivi/enseignants` | admin | PED*, OBS* | OBS : heures réalisées, en lecture, dans sa portée |
| R382 | `GET /api/suivi/vacataires.csv` | admin | CPT, PED-é |  |
| R383 | `GET /api/suivi/seances-a-verifier` | admin | PED* | filtré ou 404 hors portée |
| R384 | `PUT /api/suivi/seances/:id/visa` | admin | PED* | filtré ou 404 hors portée |

### user

| N° | Route | Aujourd'hui | Admis après ADM-01 | Portée, remarque |
|---|---|---|---|---|
| R385 | `GET /api/users` | admin | SYS |  |
| R386 | `GET /api/users/:id` | soi ou admin | soi, SYS | soi : champs limités, comme aujourd'hui |
| R387 | `POST /api/users` | admin | SYS | rôles et portées : SYS seul, jamais sur son propre compte |
| R388 | `PUT /api/users/:id` | soi ou admin | soi, SYS | soi : champs limités, comme aujourd'hui |
| R389 | `DELETE /api/users/:id/mfa` | admin | SYS | rôles et portées : SYS seul, jamais sur son propre compte |
| R390 | `GET /api/users/desactivations/apercu` | admin | SYS | rôles et portées : SYS seul, jamais sur son propre compte |
| R391 | `POST /api/users/reactivations` | admin | SYS | rôles et portées : SYS seul, jamais sur son propre compte |
| R392 | `GET /api/users/:id/desactivation` | admin | SYS | rôles et portées : SYS seul, jamais sur son propre compte |
| R393 | `POST /api/users/:id/desactivation` | admin | SYS | rôles et portées : SYS seul, jamais sur son propre compte |
| R394 | `DELETE /api/users/:id/desactivation` | admin | SYS | rôles et portées : SYS seul, jamais sur son propre compte |
| R395 | `POST /api/users/:id/reactivation` | admin | SYS | rôles et portées : SYS seul, jamais sur son propre compte |
| R396 | `POST /api/users/:id/anonymisation` | admin | SYS | rôles et portées : SYS seul, jamais sur son propre compte |
| R397 | `POST /api/users/desactivations` | admin | SYS | rôles et portées : SYS seul, jamais sur son propre compte |
| R398 | `DELETE /api/users/:id` | admin | SYS | rôles et portées : SYS seul, jamais sur son propre compte |
| R399 | `POST /api/users/import` | admin | SYS | rôles et portées : SYS seul, jamais sur son propre compte |

### evaluation · VSC-08

Le [contrat d'API des évaluations](../../api/evaluations.md) donne pour chaque nouvelle route le droit nommé, le rôle et la portée. Les routes nominatives exigent une session, le CSRF pour les écritures en navigateur, et le contrôle du mandat, du jury ou de l'identité étudiante selon l'acte. Les essais de la matrice VSC-08 sont dans les suites d'intégration de saisie, de publication et des deux écoles.

| Route | Droit nommé | Contrôle |
|---|---|---|
| `GET /api/evaluations/contextes/:contexte/candidats?usage=mandat` | `notes.mandats.gerer` | Responsable pédagogique dans la portée du contexte ; rôles actifs d'enseignant ou d'intervenant dans la base de l'école avant pagination |
| `GET /api/evaluations/contextes/:contexte/candidats?usage=jury` | `notes.jury.designer` | Direction ; rôles actifs de direction ou de responsable pédagogique couvrant le contexte dans la base de l'école avant pagination |

| `POST /api/documents/releves-academiques` | `notes.releve.delivrer` | Scolarité ; session, CSRF, contexte dans la portée et résultat de l’étudiant dans la publication active |

La recherche nominative est filtrée en base, avec un texte lié en paramètre SQL, ignoré par la journalisation. Elle ne renvoie que les identifiants et noms des candidats ainsi que l'indicateur d'enseignement pour les mandats. La lecture de délibération et le rapprochement d'effectif ajoutent les libellés autorisés aux réponses privées. Visa du chef du 15 décembre 2026 à 10 h 48.

### Demandes de documents · DOC-03, avenant 1

Les routes authentifiées ci-dessous sont sous `/api/demandes-documents`. L'ancien administrateur qui
porte le rôle `scolarite` conserve le droit de traiter la file de son école.

| Route | Garde | Contrôle |
|---|---|---|
| `GET /modeles`, `GET /`, `GET /:id`, `POST /` | `documents.demandes.delivrer` pour la file et le guichet | L'étudiant agit pour lui-même. Seule la scolarité peut fournir `id_user` au guichet ou filtrer la file avec ce champ. |
| `POST /:id/prendre`, `/bloquer`, `/debloquer`, `/refuser`, `/delivrer`, `/reprendre` | `documents.demandes.delivrer` | CSRF en session navigateur. Le droit précède la lecture brute du PDF. Un bulletin exige aussi `notes.releve.delivrer`. |
| `GET /:id/fichier`, `POST /:id/retirer` | Étudiant propriétaire, ou `documents.demandes.delivrer` pour la seule lecture du PDF | L'accès au PDF ou le retrait d'une demande d'un autre étudiant répond 404. |
| `GET /catalogue/reglages`, `PUT /catalogue/reglages/:code` | `requireAdmin`, comme le réglage de l'établissement | Réglages de la seule école de la session. CSRF sur l'écriture en navigateur. |
