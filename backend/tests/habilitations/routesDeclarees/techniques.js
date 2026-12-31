/**
 * Liste blanche du test routes.declarees (ADM-01, plan adm-01-routes-declarees.md, § 4.2).
 * Gardes préalables, et montages qui ne répondent pas à une route.
 * Une entrée par route ; le commentaire renvoie à la ligne de l'annexe (adm-01-routes.md, R…) ou de
 * son avenant (adm-01-avenant-routes-absentes.md, A…) qui décrit le contrôle d'aujourd'hui.
 */

export const TECHNIQUES = [
    {
        categorie: "technique",
        raison: "gardes préalables posées sur l'app avant le routeur de la route : la session d'abord (défi de jeu, R215 ; fichiers d'un événement), la route elle-même vient ensuite",
        routes: [
            "POST /api/jeux/:code/defis/:idDefi/solution (garde préalable)", // R215
            "PUT «^\\/api\\/evenements\\/[^/]+\\/fichiers(?:\\/[^/]+)?\\/?$» (garde préalable)",
            "DELETE «^\\/api\\/evenements\\/[^/]+\\/fichiers(?:\\/[^/]+)?\\/?$» (garde préalable)",
        ],
    },
    {
        categorie: "technique",
        raison: "fournisseur OpenID Connect pour ClassQuiz : limiteur, interrupteur de l'option, puis le fournisseur, qui authentifie lui-même",
        routes: [
            "MONTAGE /api/oidc anonyme",
            "MONTAGE /api/oidc anonyme (2)",
            "MONTAGE /api/oidc anonyme (3)",
        ],
    },
    {
        categorie: "technique",
        raison: "intergiciels montés sur un chemin, qui ne répondent pas à une route : limiteurs, en-têtes sans cache, lecture du corps, interrupteurs d'option, réponses 404 et d'erreur sans fuite du corps, périmètre des statistiques",
        routes: [
            "MONTAGE /api/questions-classe sansCacheQuestions",
            "MONTAGE /api/devoirs sansCacheDevoirs",
            "MONTAGE /api/quiz/webhook anonyme",
            "MONTAGE /api/projets-filiere evaluationsPrivees",
            "MONTAGE /api/evaluations evaluationsPrivees",
            "MONTAGE /api/statistiques anonyme",
            "MONTAGE /api/assistant-planification exigerAssistantActif",
            "MONTAGE /api/projets-filiere anonyme",
            "MONTAGE /api/projets-filiere anonyme (2)",
            "MONTAGE /api/evaluations anonyme",
            "MONTAGE /api/evaluations anonyme (2)",
            "MONTAGE /api/sessions-jeu anonyme",
            "MONTAGE /api/quiz-direct anonyme",
            "MONTAGE /api/presences/seances/:id/hors-ligne anonyme",
            "MONTAGE /api/presences/seances/:id/hors-ligne anonyme (2)",
            "MONTAGE /api/devoirs exigerDevoirsActifs",
            "MONTAGE /api/conventions-stage anonyme",
            "MONTAGE /api/documents anonyme",
            "MONTAGE /api/demandes-documents anonyme",
            "MONTAGE /api/justificatifs exigerJustificatifsActifs",
            "MONTAGE /api/bibliotheque anonyme",
            "MONTAGE /api/questions-classe erreurPriveeQuestions",
        ],
    },
];
