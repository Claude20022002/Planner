/**
 * Liste blanche du test routes.declarees (ADM-01, plan adm-01-routes-declarees.md, § 4.2).
 * Routes qui gardent l'ancien contrôle (adaptateurs du lot a, retirés au lot f).
 * Le second groupe vient du relevé du 25 déc. (question 1).
 * Une entrée par route ; le commentaire renvoie à la ligne de l'annexe (adm-01-routes.md, R…) ou de
 * son avenant (adm-01-avenant-routes-absentes.md, A…) qui décrit le contrôle d'aujourd'hui.
 */

/** Fichiers de routes autorisés à garder l'ancien contrôle. */
export const FICHIERS_ADAPTATEURS = [
    "affectationRoutes.js",
    "ancienRoutes.js",
    "demandeDocumentRoutes.js",
    "emploiDuTempsRoutes.js",
    "evenementFichiersRoutes.js",
    "generationAutomatiqueRoutes.js",
    "calendrierRoutes.js",
    "disponibiliteRoutes.js",
    "evenementRoutes.js",
    "examenRoutes.js",
    "preparationRoutes.js",
    "quizIaRoutes.js",
    "serviceRoutes.js",
    "statistiquesRoutes.js",
    "studioQuizRoutes.js",
    "suiviRoutes.js",
];

export const ADAPTATEURS = [
    {
        categorie: "adaptateur",
        raison: "adaptateur jusqu'au lot f",
        routes: [
            "GET /api/affectations", // R2
            "GET /api/affectations/enseignant/:id_enseignant", // R3
            "GET /api/affectations/groupe/:id_groupe", // R4
            "POST /api/affectations/verifier", // R5
            "POST /api/affectations", // R7
            "PUT /api/affectations/:id", // R8
            "PUT /api/affectations/:id/lien-visio", // R9
            "DELETE /api/affectations/:id", // R10
            "GET /api/anciens/statistiques", // A101
            "DELETE /api/anciens/:idUser", // A102
            "GET /api/demandes-documents/catalogue/reglages",
            "PUT /api/demandes-documents/catalogue/reglages/:code",
            "GET /api/emplois-du-temps/enseignant/moi", // A060
            "GET /api/emplois-du-temps/enseignant/:id", // R99
            "GET /api/emplois-du-temps/groupe/:id", // R100
            "GET /api/emplois-du-temps/moi", // R101
            "GET /api/emplois-du-temps/groupe/:id/mensuel", // R102
            "GET /api/emplois-du-temps/etudiant/:id", // R103
            "POST /api/emplois-du-temps/generer", // R105
            "PUT /api/evenements/:id/fichiers/:rang", // A051
            "DELETE /api/evenements/:id/fichiers/:rang", // A052
            "POST /api/generation-automatique/generer", // R187
            "POST /api/generation-automatique/sessions/:id/arreter", // R190
            "GET /api/generation-automatique/snapshots", // R191
            "GET /api/generation-automatique/snapshots/:id", // R192
            "POST /api/generation-automatique/snapshots/:id/activate", // R193
            "POST /api/generation-automatique/snapshots/:id/rollback", // R194
        ],
    },
    {
        categorie: "adaptateur",
        raison: "adaptateur jusqu'au lot f (relevé du 25 déc.)",
        routes: [
            "POST /api/calendrier/annees", // R37
            "PUT /api/calendrier/annees/:id", // R38
            "DELETE /api/calendrier/annees/:id", // R39
            "POST /api/calendrier/annees/:id/feries", // R40
            "POST /api/calendrier/annees/:idAnnee/periodes", // R41
            "PUT /api/calendrier/periodes/:id", // R42
            "DELETE /api/calendrier/periodes/:id", // R43
            "GET /api/disponibilites", // R92
            "GET /api/disponibilites/enseignant/:id_enseignant", // R93
            "GET /api/disponibilites/enseignant/:id_enseignant/indisponibilites", // R94
            "GET /api/disponibilites/:id", // R95
            "POST /api/disponibilites", // R96
            "PUT /api/disponibilites/:id", // R97
            "DELETE /api/disponibilites/:id", // R98
            "GET /api/evenements/:id/apercu-horaire", // A053
            "GET /api/evenements/:id/apercu-horaire/proposition", // A054
            "POST /api/evenements/:id/apercu-horaire/a-reprogrammer", // A055
            "POST /api/evenements/:id/apercu-horaire/garder", // A056
            "GET /api/examens/mes-examens", // R168
            "GET /api/examens/:id/convocations", // A057
            "GET /api/examens/:id/emargement", // A058
            "GET /api/preparation", // R251
            "POST /api/preparation/relancer", // R252
            "GET /api/quiz-ia/disponibilite", // R281
            "POST /api/quiz-ia/generations", // R282
            "GET /api/quiz-ia/generations", // R283
            "GET /api/quiz-ia/generations/:id", // R284
            "PUT /api/quiz-ia/generations/:id/questions", // R285
            "POST /api/quiz-ia/generations/:id/creer", // R286
            "POST /api/quiz-ia/generations/:id/questions/:index/regenerer", // R287
            "GET /api/services/mes-services", // R310
            "PATCH /api/services/:id/reponse", // R311
            "GET /api/statistiques/salles/occupation", // R329
            "GET /api/statistiques/salles/:id/occupation", // R330
            "GET /api/statistiques/salles/frequence", // R331
            "GET /api/statistiques/activite/heures-creuses", // R332
            "GET /api/statistiques/activite/pics", // R333
            "GET /api/statistiques/enseignants/charge", // R334
            "GET /api/statistiques/groupes/occupation", // R335
            "GET /api/statistiques/dashboard", // R336
            "GET /api/statistiques/kpis", // R337
            "GET /api/statistiques/usage", // R338
            "GET /api/statistiques/usage.csv", // R339
            "GET /api/studio-quiz/capacite", // A175
            "GET /api/studio-quiz/questionnaires", // R340
            "POST /api/studio-quiz/questionnaires", // R341
            "POST /api/studio-quiz/import", // R342
            "GET /api/studio-quiz/questionnaires/:id", // R343
            "PUT /api/studio-quiz/questionnaires/:id", // R344
            "DELETE /api/studio-quiz/questionnaires/:id", // R345
            "POST /api/studio-quiz/questionnaires/:id/dupliquer", // R346
            "POST /api/studio-quiz/questionnaires/:id/sections", // A171
            "PUT /api/studio-quiz/questionnaires/:id/sections/ordre", // A172
            "PUT /api/studio-quiz/sections/:id", // A173
            "DELETE /api/studio-quiz/sections/:id", // A174
            "GET /api/studio-quiz/questionnaires/:id/export", // R347
            "GET /api/studio-quiz/classquiz", // R348
            "POST /api/studio-quiz/classquiz/importer", // R349
            "POST /api/studio-quiz/questionnaires/:id/questions", // R350
            "PUT /api/studio-quiz/questionnaires/:id/ordre", // R351
            "PUT /api/studio-quiz/questions/:id", // R352
            "DELETE /api/studio-quiz/questions/:id", // R353
            "POST /api/studio-quiz/questions/:id/relue", // R354
            "POST /api/studio-quiz/questions/:id/dupliquer", // R355
            "GET /api/studio-quiz/medias", // R356
            "POST /api/studio-quiz/medias/voix", // R357
            "POST /api/studio-quiz/medias", // R358
            "GET /api/studio-quiz/medias/:id", // R359
            "PUT /api/studio-quiz/medias/:id", // R360
            "DELETE /api/studio-quiz/medias/:id", // R361
            "GET /api/studio-quiz/medias/:id/contenu", // R362
            "POST /api/studio-quiz/medias/:id/transcrire", // R363
            "GET /api/studio-quiz/ia", // R364
            "POST /api/studio-quiz/ia/generations", // R365
            "POST /api/studio-quiz/questions/:id/regenerer", // R366
            "POST /api/studio-quiz/questions/:id/illustrer", // R367
            "GET /api/studio-quiz/sessions", // R368
            "POST /api/studio-quiz/questionnaires/:id/sessions", // R369
            "PUT /api/studio-quiz/sessions/:id", // R370
            "DELETE /api/studio-quiz/sessions/:id", // R371
            "GET /api/studio-quiz/sessions/:id/resultats", // R372
            "GET /api/studio-quiz/sessions/:id/resultats.csv", // R373
            "GET /api/studio-quiz/sessions/:id/synthese", // QJE-14c, contrôle de R372 ; numéro A… à demander
            "GET /api/studio-quiz/copies/:id", // R374
            "PUT /api/studio-quiz/copies/:id/questions/:idq/note", // R375
            "GET /api/studio-quiz/sessions/:id/eleves", // R376
            "POST /api/studio-quiz/sessions/:id/copies-saisies", // R377
            "PUT /api/studio-quiz/copies/:id/saisie", // R378
            "POST /api/suivi/actualiser", // R379
            "GET /api/suivi/modules", // R380
            "GET /api/suivi/enseignants", // R381
            "GET /api/suivi/vacataires.csv", // R382
            "GET /api/suivi/seances-a-verifier", // R383
            "PUT /api/suivi/seances/:id/visa", // R384
        ],
    },
];
