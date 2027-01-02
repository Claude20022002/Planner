/**
 * Liste blanche du test routes.declarees (ADM-01, plan adm-01-routes-declarees.md, § 4.2).
 * Routes en session dont le contrôle de l'objet est dans le contrôleur ou le service
 * (question 2), première partie.
 * Une entrée par route ; le commentaire renvoie à la ligne de l'annexe (adm-01-routes.md, R…) ou de
 * son avenant (adm-01-avenant-routes-absentes.md, A…) qui décrit le contrôle d'aujourd'hui.
 */

export const SOI_1 = [
    {
        categorie: "soi",
        raison: "le compte agit sur lui-même : son profil (/me), son mot de passe, ses sessions et appareils, sa double authentification, sa passerelle vers les sites web",
        routes: [
            "GET /api/auth/mfa",
            "POST /api/auth/mfa/inscription",
            "POST /api/auth/mfa/confirmation",
            "POST /api/auth/mfa/codes-secours",
            "POST /api/auth/mfa/desactivation",
            "POST /api/auth/logout-all",
            "GET /api/auth/me",
            "POST /api/auth/change-password",
            "GET /api/auth/sessions",
            "DELETE /api/auth/sessions/:sessionId",
            "POST /api/auth/passerelle",
        ],
    },
    {
        categorie: "soi",
        raison: "lecture du référentiel de l'école ouverte à tout compte connecté (annexe : « connecté ») : filières et leurs responsables, groupes, salles, cours, créneaux, campus, années, événements, emploi du temps d'une salle",
        routes: [
            "GET /api/filieres/:id/responsables", // R179
            "GET /api/filieres", // R182
            "GET /api/filieres/:id", // R183
            "GET /api/groupes", // R195
            "GET /api/groupes/arbre", // R196
            "GET /api/groupes/:id", // R197
            "GET /api/salles", // R302
            "GET /api/salles/referentiel", // R303
            "GET /api/salles/disponibles/liste", // R304
            "GET /api/salles/:id", // R306
            "GET /api/cours", // R60
            "GET /api/cours/:id", // R61
            "GET /api/cours/:idCours/composantes", // R65
            "GET /api/creneaux", // R67
            "GET /api/creneaux/:id", // R68
            "GET /api/campus", // R44
            "GET /api/campus/trajets", // R45
            "GET /api/calendrier/annees", // R36
            "GET /api/evenements", // R161
            "GET /api/evenements/:id", // R162
            "GET /api/emplois-du-temps/salle/:id", // R104 (un étudiant : horaires occupés seulement)
        ],
    },
    {
        categorie: "soi",
        raison: "contrôle dans le contrôleur : l'enseignant de la séance, l'administration (rôle de compatibilité) ; un étudiant reçoit 404",
        routes: [
            "GET /api/affectations/:id", // R6
        ],
    },
    {
        categorie: "soi",
        raison: "contrôle dans le contrôleur : l'auteur de la demande, ou le droit changements.traiter (404 sinon)",
        routes: [
            "GET /api/demandes-report/:id", // R77
        ],
    },
    {
        categorie: "soi",
        raison: "lecture selon l'enseignant de la déclaration et la portée du droit disponibilites.lire",
        routes: ["GET /api/disponibilites/:id"], // R95
    },
    {
        categorie: "soi",
        raison: "exigerSuiviEleve (middleware/porteeReferentiel.js) : l'étudiant lui-même, les rôles qui suivent les élèves, le responsable pédagogique dans sa portée",
        routes: [
            "GET /api/appartenances/etudiant/:id_etudiant", // R30
        ],
    },
    {
        categorie: "soi",
        raison: "droit planning.lire exigé par exigerLectureStudio (enveloppe de exigerDroit), puis portée de la vue",
        routes: [
            "GET /api/studio-planification/semaine",
            "GET /api/studio-planification/indicateurs",
            "GET /api/studio-planification/problemes",
        ],
    },
    {
        categorie: "soi",
        raison: "peutLireFichiers dans la route : la cible de l'événement (école, enseignants ou étudiants ciblés)",
        routes: [
            "GET /api/evenements/:id/fichiers", // A049
            "GET /api/evenements/:id/fichiers/:rang", // A050
        ],
    },
    {
        categorie: "soi",
        raison: "contrôle dans le service : gestionnaire de la filière, encadrant actif, étudiant éligible ou ciblé, selon la route",
        routes: [
            "GET /api/projets-filiere", // A145
            "GET /api/projets-filiere/:id", // A146
            "POST /api/projets-filiere", // A147
            "PATCH /api/projets-filiere/:id", // A148
            "DELETE /api/projets-filiere/:id", // A149
            "GET /api/projets-filiere/:id/fichiers/:rang", // A150
            "PUT /api/projets-filiere/:id/fichiers/:rang", // A151
            "DELETE /api/projets-filiere/:id/fichiers/:rang", // A152
            "PATCH /api/projets-filiere/:id/configuration-livrables", // A153
            "GET /api/projets-filiere/:id/etudiants-eligibles", // A154
            "GET /api/projets-filiere/:id/mon-equipe", // A155
            "PUT /api/projets-filiere/:id/mon-equipe", // A156
            "GET /api/projets-filiere/:id/equipes/:equipe", // A157
            "PATCH /api/projets-filiere/:id/equipes/:equipe", // A158
            "GET /api/projets-filiere/:id/jalons/:jalon/mon-rendu", // A159
            "PUT /api/projets-filiere/:id/jalons/:jalon/mon-rendu", // A160
            "GET /api/projets-filiere/:id/jalons/:jalon/rendus", // A161
            "GET /api/projets-filiere/:id/jalons/:jalon/rendus/:rendu/fichier", // A162
            "PUT /api/projets-filiere/:id/jalons/:jalon/rendus-papier", // A163
        ],
    },
    {
        categorie: "soi",
        raison: "droit notes.mandats.gerer ou notes.jury.designer vérifié dans le service (lireContexte), puis portée du contexte",
        routes: [
            "GET /api/evaluations/contextes/:contexte/candidats",
        ],
    },
    {
        categorie: "soi",
        raison: "contrôle dans le service : les parties et les quiz du compte (enseignant, intervenant, étudiant)",
        routes: [
            "GET /api/quiz/config", // R288
            "POST /api/quiz/parties", // R289
            "GET /api/quiz/parties/en-cours", // R290
            "GET /api/quiz/parties/historique", // R291
            "GET /api/quiz/parties/:id/resultats", // R292
            "GET /api/quiz/mes-quiz/:id", // R293
            "PUT /api/quiz/mes-quiz/:id", // R294
        ],
    },
    {
        categorie: "soi",
        raison: "contrôle dans le service : l'animateur sur son direct, le joueur inscrit sur le sien",
        routes: [
            "POST /api/quiz-direct", // R274
            "GET /api/quiz-direct/:id", // R275
            "POST /api/quiz-direct/:id/suivante",
            "POST /api/quiz-direct/:id/fermer",
            "POST /api/quiz-direct/:id/classement",
            "POST /api/quiz-direct/:id/terminer",
            "POST /api/quiz-direct/:id/rejoindre", // R277
            "GET /api/quiz-direct/:id/joueur", // R278
            "POST /api/quiz-direct/:id/reponses", // R279
            "GET /api/quiz-direct/:id/medias/:idMedia", // R280
        ],
    },
    {
        categorie: "soi",
        raison: "contrôle dans le service : les activités du compte",
        routes: [
            "GET /api/activites", // R1
        ],
    },
    {
        categorie: "soi",
        raison: "contrôle dans le service : destinataire, auteur, direction et scolarité, ciblage par portée et par groupe",
        routes: [
            "GET /api/annonces", // R16
            "GET /api/annonces/cibles", // R17
            "GET /api/annonces/envoyees", // R18
            "POST /api/annonces", // R19
            "GET /api/annonces/:id", // R20
            "POST /api/annonces/:id/lue", // R21
            "GET /api/annonces/:id/lecteurs", // R22
            "POST /api/annonces/:id/relancer", // R23
            "PUT /api/annonces/:id/piece-jointe", // R24
            "GET /api/annonces/:id/piece-jointe", // R25
            "DELETE /api/annonces/:id", // R26
        ],
    },
    {
        categorie: "soi",
        raison: "contrôle dans le service : scolarité par le rôle de compatibilité, enseignant responsable de la filière ou auteur de l'offre",
        routes: [
            "POST /api/offres-stage", // A064
            "PUT /api/offres-stage/:id", // A066
            "POST /api/offres-stage/:id/publication", // A067
            "DELETE /api/offres-stage/:id", // A068
        ],
    },
    {
        categorie: "soi",
        raison: "l'abonnement d'agenda du compte (R11, R12) ; publication du mois par l'administration ou le responsable de la filière, état des envois refusé à l'étudiant, dans le service (R13, R14 : rôles visés à l'annexe)",
        routes: [
            "GET /api/agenda/abonnement", // R11
            "POST /api/agenda/abonnement/renouveler", // R12
            "POST /api/agenda/edt-mensuel/publier", // R13
            "GET /api/agenda/edt-mensuel/etat", // R14
        ],
    },
    {
        categorie: "soi",
        raison: "contrôle dans le service : l'enseignant ou l'intervenant de la séance",
        routes: [
            "GET /api/presences/seances/:id/hors-ligne/disponible", // R32
            "POST /api/presences/seances/:id/hors-ligne/preparer", // R33
            "POST /api/presences/seances/:id/hors-ligne/deverrouiller", // R34
            "POST /api/presences/seances/:id/hors-ligne/envoyer", // R35
        ],
    },
];
