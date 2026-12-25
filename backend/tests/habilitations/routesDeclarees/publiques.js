/**
 * Liste blanche du test routes.declarees (ADM-01, plan adm-01-routes-declarees.md, § 4.2).
 * Routes sans session.
 * Une entrée par route ; le commentaire renvoie à la ligne de l'annexe (adm-01-routes.md, R…) ou de
 * son avenant (adm-01-avenant-routes-absentes.md, A…) qui décrit le contrôle d'aujourd'hui.
 */

export const PUBLIQUES = [
    {
        categorie: "publique",
        raison: "connexion et récupération du compte : se connecter, vérifier la double authentification, se déconnecter, renouveler la session, réinitialiser le mot de passe, suivre la passerelle de l'application par un code à usage unique",
        routes: [
            "GET /api/auth/csrf-token",
            "POST /api/auth/login",
            "POST /api/auth/mfa/verifier",
            "POST /api/auth/logout",
            "POST /api/auth/refresh",
            "GET /api/auth/passerelle",
            "POST /api/auth/forgot-password",
            "POST /api/auth/reset-password",
        ],
    },
    {
        categorie: "publique",
        raison: "liens publics à jeton ou à code, sans compte : offre de stage partagée (A062), vérification d'un document délivré (A039), suivi du tuteur de stage (A069, A070), agenda abonné par lien signé (R15)",
        routes: [
            "GET /api/offres-stage/publiques/:jeton", // A062
            "GET /api/documents/verification/:code", // A039
            "GET /api/suivi-stage/p/:jeton", // A069
            "PUT /api/suivi-stage/p/:jeton/presences", // A070
            "GET /api/agenda/:fichier", // R15
        ],
    },
    {
        categorie: "publique",
        raison: "services authentifiés par leur propre secret : webhook signé de ClassQuiz (A061), référentiel pour StudyLib par jeton de service, mesures de la sonde par le jeton de supervision",
        routes: [
            "POST /api/quiz/webhook", // A061
            "GET /api/integration/referentiel",
            "GET /api/supervision/mesures",
        ],
    },
    {
        categorie: "publique",
        raison: "informations publiques sans donnée de compte : identité et logo de l'école (R148, R149), santé du service, clés publiques de signature",
        routes: [
            "GET /api/etablissement", // R148
            "GET /api/etablissement/logo", // R149
            "GET /",
            "GET /health",
            "GET /api/supervision/sante",
            "GET /api/.well-known/jwks.json",
        ],
    },
    {
        categorie: "publique",
        raison: "étape d'interaction du fournisseur OpenID Connect : session lue si elle existe (optionalAuth), le fournisseur décide",
        routes: [
            "GET /api/oidc/interaction/:uid",
        ],
    },
];
