import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import "./models/index.js"; // Import pour initialiser les relations
import { parseCookies } from "./middleware/cookieMiddleware.js";
import { csrfProtection } from "./middleware/csrfMiddleware.js";
import { exigerChangementMotDePasse } from "./middleware/passwordChangeMiddleware.js";
import { exigerDoubleAuthentification } from "./middleware/mfaMiddleware.js";

// Import des routes
import userRoutes from "./routes/userRoutes.js";
import enseignantRoutes from "./routes/enseignantRoutes.js";
import etudiantRoutes from "./routes/etudiantRoutes.js";
import filiereRoutes from "./routes/filiereRoutes.js";
import groupeRoutes from "./routes/groupeRoutes.js";
import salleRoutes from "./routes/salleRoutes.js";
import coursRoutes from "./routes/coursRoutes.js";
import creneauRoutes from "./routes/creneauRoutes.js";
import affectationRoutes from "./routes/affectationRoutes.js";
import demandeReportRoutes from "./routes/demandeReportRoutes.js";
import conflitRoutes from "./routes/conflitRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
// historiqueAffectationRoutes désactivé — fonctionnalité non utilisée par le frontend
import disponibiliteRoutes from "./routes/disponibiliteRoutes.js";
import appartenirRoutes from "./routes/appartenirRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import emploiDuTempsRoutes from "./routes/emploiDuTempsRoutes.js";
import statistiquesRoutes from "./routes/statistiquesRoutes.js";
import generationAutomatiqueRoutes from "./routes/generationAutomatiqueRoutes.js";
import studioPlanificationRoutes from "./routes/studioPlanificationRoutes.js";
import assistantPlanificationRoutes from "./routes/assistantPlanificationRoutes.js";
import campusRoutes from "./routes/campusRoutes.js";
import calendrierRoutes from "./routes/calendrierRoutes.js";
import evenementRoutes from "./routes/evenementRoutes.js";
import { CHEMIN_FICHIERS_EVENEMENT } from "./routes/evenementFichiersRoutes.js";
import evaluationRoutes, { CHEMIN_EVALUATIONS, MONTAGE_EVALUATIONS, evaluationsPrivees } from "./routes/evaluationRoutes.js";
import projetsFiliereRoutes, { CHEMIN_PROJETS_FILIERE, MONTAGE_PROJETS_FILIERE } from "./routes/projetsFiliereRoutes.js";
import parametrePlanningRoutes from "./routes/parametrePlanningRoutes.js";
import moteurValeursRoutes from "./routes/moteurValeursRoutes.js";
import moteurContraintesRoutes from "./routes/moteurContraintesRoutes.js";
import composanteRoutes from "./routes/composanteRoutes.js";
import enseignementRoutes from "./routes/enseignementRoutes.js";
import serviceRoutes from "./routes/serviceRoutes.js";
import reservationRoutes from "./routes/reservationRoutes.js";
import examenRoutes from "./routes/examenRoutes.js";
import imprevuRoutes from "./routes/imprevuRoutes.js";
import suiviRoutes from "./routes/suiviRoutes.js";
// Suivi d'un stage (STA-02, lot 2) : présence en entreprise et jalons, plus la page du tuteur
import suiviStageRoutes, { suiviStagePubliques } from "./routes/suiviStageRoutes.js";
import preparationRoutes from "./routes/preparationRoutes.js";
import integrationRoutes from "./routes/integrationRoutes.js";
import pushTokenRoutes from "./routes/pushTokenRoutes.js";
import oidcRoutes from "./routes/oidcRoutes.js";
import quizRoutes, { webhookQuiz } from "./routes/quizRoutes.js";
import jeuxRoutes from "./routes/jeuxRoutes.js";
import sessionJeuRoutes from "./routes/sessionJeuRoutes.js";
import quizDirectRoutes from "./routes/quizDirectRoutes.js";
import activiteRoutes from "./routes/activiteRoutes.js";
import annonceRoutes from "./routes/annonceRoutes.js";
import offreStageRoutes, { offreStagePubliques } from "./routes/offreStageRoutes.js";
// Import d'un dossier de documents dans la Bibliothèque (BIB-11)
import importBibliothequeRoutes from "./routes/importBibliothequeRoutes.js";
import agendaRoutes from "./routes/agendaRoutes.js";
import presenceRoutes from "./routes/presenceRoutes.js";
import devoirRoutes from "./routes/devoirRoutes.js";
import journalSecuriteRoutes from "./routes/journalSecuriteRoutes.js";
import quizIaRoutes from "./routes/quizIaRoutes.js";
import espaceCoursRoutes from "./routes/espaceCoursRoutes.js";
import questionsClasseRoutes, { CHEMIN_QUESTIONS_CLASSE, erreurPriveeQuestions, sansCacheQuestions } from "./routes/questionsClasseRoutes.js";
import sondageRoutes from "./routes/sondageRoutes.js";
import signauxRoutes from "./routes/signauxRoutes.js";
import etablissementRoutes from "./routes/etablissementRoutes.js";
import studioQuizRoutes from "./routes/studioQuizRoutes.js";
import questionnaireRoutes from "./routes/questionnaireRoutes.js";
import passationRoutes from "./routes/passationRoutes.js";
import supervisionRoutes from "./routes/supervisionRoutes.js";
// Avis de stage et idées de projet (STA-03, docs/conception/stages/sta-03-avis-idees.md)
import avisStageRoutes from "./routes/avisStageRoutes.js";
import ideeProjetRoutes from "./routes/ideeProjetRoutes.js";
// Anciens élèves (STA-04, docs/conception/stages/sta-04-anciens-eleves.md)
import ancienRoutes from "./routes/ancienRoutes.js";
// Conventions de stage et tuteur (STA-02, docs/conception/stages/sta-02-conventions.md)
import conventionStageRoutes from "./routes/conventionStageRoutes.js";
// Documents vérifiables (DOC-01, docs/conception/documents/doc-01-certificats.md)
import documentRoutes, { documentsPubliques } from "./routes/documentRoutes.js";
// Demandes de documents et leur suivi (DOC-03, docs/conception/documents/doc-03-demandes.md)
import demandeDocumentRoutes from "./routes/demandeDocumentRoutes.js";
import justificatifRoutes from "./routes/justificatifRoutes.js";
// Bibliothèque : l'API des documents (BIB-06, docs/api/bibliotheque.md)
import bibliothequeRoutes from "./routes/bibliothequeRoutes.js";
import liensBibliothequeRoutes from "./routes/liensBibliothequeRoutes.js";
import { mesurerRequetes } from "./middleware/mesureMiddleware.js";
import { MONTAGE as OIDC_MONTAGE } from "./services/oidc/provider.js";

// Import des middlewares
import {
    logger,
    securityHeaders,
    customSecurityHeaders,
    apiRateLimiter,
    errorHandler,
    notFound,
    optionalAuth,
} from "./middleware/index.js";
import { choisirEtablissement } from "./middleware/etablissementMiddleware.js";
import { creerQuotaLecture } from "./middleware/quotaLecture.js";
import { lireCorpsStructure } from "./middleware/lecteursCorps.js";
import { authenticateToken } from './middleware/authMiddleware.js';

dotenv.config();

/**
 * Application Express sans démarrage du serveur ni accès à la base au chargement.
 * Le démarrage (connexion DB, synchronisation, listen) est fait par server.js ;
 * les tests d'intégration importent directement cette app.
 */
const app = express();

// Derrière nginx : l'IP réelle du client est dans X-Forwarded-For.
// Indispensable pour que le rate limiting ne traite pas toute l'école comme une seule IP.
app.set("trust proxy", Number(process.env.TRUST_PROXY_HOPS ?? 1));

// ==================== MIDDLEWARES GLOBAUX ====================

// Durée et code de chaque requête, pour la supervision (lot ME-21) : en tout premier
app.use(mesurerRequetes);

// Sécurité
app.use(securityHeaders);
app.use(customSecurityHeaders);

// CORS — restreindre aux origines connues (frontend dev + prod via ALLOWED_ORIGINS)
const allowedOrigins = process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(",").map((o) => o.trim())
    : ["http://localhost:5173", "http://localhost:3000"];

app.use(
    cors({
        // Origine inconnue : pas d'en-têtes CORS (le navigateur bloque la lecture) plutôt
        // qu'une erreur 500 ; les écritures sont de plus refusées par la protection CSRF.
        origin: (origin, callback) => {
            callback(null, !origin || allowedOrigins.includes(origin));
        },
        credentials: true,
    })
);

app.use(creerQuotaLecture());
// Établissement de la requête (D-03, essai de ME-3a) : avant tout accès à la base
app.use(CHEMIN_QUESTIONS_CLASSE, sansCacheQuestions);
app.use(choisirEtablissement);

// Fournisseur OpenID Connect (ClassQuiz) : avant les lecteurs de corps, qu'oidc-provider gère
// lui-même ; hors CSRF (le client s'authentifie par son secret sur /token)
app.use(OIDC_MONTAGE, apiRateLimiter, oidcRoutes);
// Webhook signé de ClassQuiz (« partie démarrée ») : corps brut pour vérifier la signature HMAC
app.use("/api/quiz/webhook", apiRateLimiter, webhookQuiz);

// Les projets lisent leur corps dans le routeur, après authentification et contrôle de la cible.
const CHEMIN_FICHIER_REMISE_STAGE = /^\/api\/conventions-stage\/\d+\/remises\/(?:rapport|presentation)\/fichier$/i;
app.use((req, res, next) => (CHEMIN_EVALUATIONS.test(req.path) || CHEMIN_PROJETS_FILIERE.test(req.path) || (req.method === "PUT" && CHEMIN_FICHIERS_EVENEMENT.test(req.path))
    || (req.method === "PUT" && CHEMIN_FICHIER_REMISE_STAGE.test(req.path))
    ? next()
    : lireCorpsStructure(req, res, next)));
app.use(parseCookies);

// Le compte d'abord : le limiteur global compte par compte connecté, par adresse IP sinon
app.use(optionalAuth);
// Rate limiting global. Sauf les sessions de jeu et le quiz en direct : chaque téléphone y relit
// l'écran toutes les quelques secondes, ce qui épuiserait la limite du compte ; leurs routeurs ont
// leur propre limite, par compte
const RELUS_EN_CLASSE = ["/api/sessions-jeu", "/api/quiz-direct"];
app.use((req, res, next) => (RELUS_EN_CLASSE.some((p) => req.path.startsWith(p)) ? next() : apiRateLimiter(req, res, next)));

// Logging
app.use(logger);

// Fiche partagée d'une offre de stage (STA-01) : lecture seule, sans compte donc avant CSRF et les
// gardes de session ; le routeur pose son propre limiteur, no-store et noindex
app.use("/api/offres-stage/publiques", offreStagePubliques);

// Vérification publique d'un document (DOC-01) : lecture seule par le code, sans compte donc avant
// CSRF et les gardes de session ; le routeur pose son propre limiteur, no-store et noindex
app.use("/api/documents/verification", documentsPubliques);
// Page du tuteur (STA-02, lot 2) : lecture et écriture par le jeton seul, sans compte donc avant CSRF ;
// le routeur pose son propre limiteur, no-store et noindex
app.use("/api/suivi-stage/p", suiviStagePubliques);

// ==================== ROUTES ====================

// Protection CSRF (cookie-to-header) sur toutes les méthodes modifiantes ;
// les routes d'authentification publiques sont exemptées dans le middleware.
// Authenticate solution requests first; this does not exempt authenticated writes from CSRF.
app.post('/api/jeux/:code/defis/:idDefi/solution', authenticateToken);
app.put(CHEMIN_FICHIERS_EVENEMENT, authenticateToken);
app.delete(CHEMIN_FICHIERS_EVENEMENT, authenticateToken);
app.use([MONTAGE_PROJETS_FILIERE, MONTAGE_EVALUATIONS], evaluationsPrivees, authenticateToken);
app.use(csrfProtection);

// Mot de passe provisoire ou invitation : rien d'autre tant qu'il n'est pas changé
app.use(exigerChangementMotDePasse);

// Administrateur sans double authentification : rien d'autre tant qu'elle n'est pas configurée
app.use(exigerDoubleAuthentification);

// Supervision (lot ME-21) : lue par la sonde extérieure, sans compte ; avant les routeurs montés sur
// /api qui demandent une connexion
app.use("/api/supervision", supervisionRoutes);
app.use("/api/auth", authRoutes);
// JWKS (public) et référentiel pour StudyLib (jeton de service) : connexion unique, phase C
app.use("/api", integrationRoutes);
app.use("/api/users", userRoutes);
app.use("/api/enseignants", enseignantRoutes);
app.use("/api/etudiants", etudiantRoutes);
app.use("/api/filieres", filiereRoutes);
app.use("/api/groupes", groupeRoutes);
app.use("/api/salles", salleRoutes);
app.use("/api/cours", coursRoutes);
app.use("/api/creneaux", creneauRoutes);
app.use("/api/affectations", affectationRoutes);
app.use("/api/demandes-report", demandeReportRoutes);
app.use("/api/conflits", conflitRoutes);
app.use("/api/notifications", notificationRoutes);
// /api/historiques désactivé — HistoriqueAffectation non utilisé côté frontend
app.use("/api/disponibilites", disponibiliteRoutes);
app.use("/api/appartenances", appartenirRoutes);
app.use("/api/emplois-du-temps", emploiDuTempsRoutes);
app.use("/api/statistiques", statistiquesRoutes);
app.use("/api/generation-automatique", generationAutomatiqueRoutes);
app.use("/api/studio-planification", studioPlanificationRoutes);
app.use("/api/assistant-planification", assistantPlanificationRoutes);
app.use("/api/campus", campusRoutes);
app.use("/api/calendrier", calendrierRoutes);
app.use("/api/evenements", evenementRoutes);
app.use(MONTAGE_PROJETS_FILIERE, projetsFiliereRoutes);
app.use(MONTAGE_EVALUATIONS, evaluationRoutes);
app.use("/api/parametres-planning", parametrePlanningRoutes);
app.use("/api/moteur", moteurValeursRoutes);
app.use("/api/moteur", moteurContraintesRoutes);
app.use("/api/composantes", composanteRoutes);
app.use("/api/enseignements", enseignementRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/reservations", reservationRoutes);
app.use("/api/examens", examenRoutes);
app.use("/api/imprevus", imprevuRoutes);
app.use("/api/suivi", suiviRoutes);
app.use("/api/preparation", preparationRoutes);
app.use("/api/push-tokens", pushTokenRoutes);
app.use("/api/quiz", quizRoutes);
app.use("/api/jeux", jeuxRoutes);
app.use("/api/sessions-jeu", sessionJeuRoutes);
app.use("/api/quiz-direct", quizDirectRoutes);
app.use("/api/activites", activiteRoutes);
app.use("/api/annonces", annonceRoutes);
app.use("/api/offres-stage", offreStageRoutes);
app.use("/api/bibliotheque/import", importBibliothequeRoutes);
app.use("/api/agenda", agendaRoutes);
app.use("/api/presences", presenceRoutes);
app.use("/api/devoirs", devoirRoutes);
app.use("/api/journal-securite", journalSecuriteRoutes);
app.use("/api/quiz-ia", quizIaRoutes);
// Espace de cours des classes (docs/archives/plans/espace-de-cours.md) : /classes, /sections-cours, /supports-cours
app.use("/api", espaceCoursRoutes);
app.use(CHEMIN_QUESTIONS_CLASSE, questionsClasseRoutes);
app.use("/api", sondageRoutes);
app.use("/api", signauxRoutes);
app.use("/api", etablissementRoutes);
// Studio quiz : moteur de quiz natif (docs/archives/plans/studio-quiz.md)
app.use("/api/studio-quiz", studioQuizRoutes);
// Questionnaires non notés : réponses des étudiants (QJE-14c)
app.use("/api/questionnaires", questionnaireRoutes);
app.use("/api/passations", passationRoutes);
app.use("/api/avis-stage", avisStageRoutes);
app.use("/api/idees-projet", ideeProjetRoutes);
app.use("/api/anciens", ancienRoutes);
app.use("/api/conventions-stage", conventionStageRoutes);
app.use("/api/documents", documentRoutes);
app.use("/api/demandes-documents", demandeDocumentRoutes);
// Justificatifs d'absence (VSC-03a) : éteints par défaut, JUSTIFICATIFS_ACTIFS
app.use("/api/justificatifs", justificatifRoutes);
// Suivi de la convention : chemins à deux segments après l'identifiant, ils ne recouvrent pas /:id
app.use("/api/conventions-stage", suiviStageRoutes);
// Bibliothèque : l'API des documents (BIB-06, docs/api/bibliotheque.md)
app.use("/api/bibliotheque", liensBibliothequeRoutes, bibliothequeRoutes);

app.get("/", (req, res) => {
    res.json({
        message: "Planner API",
        version: "1.0.0",
        status: "running",
    });
});

// Route de santé (health check). « version » : le commit de l'image (PLANNER_VERSION, posé à la
// construction par la CI) ; la commande de mise en ligne le compare au commit demandé (lot ME-0b)
app.get("/health", (req, res) => {
    res.json({
        status: "healthy",
        version: process.env.PLANNER_VERSION || null,
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
    });
});

// ==================== GESTION DES ERREURS ====================

// Route non trouvée (404)
app.use(notFound);

// Gestion des erreurs
app.use(CHEMIN_QUESTIONS_CLASSE, erreurPriveeQuestions);
app.use(errorHandler);

export default app;
