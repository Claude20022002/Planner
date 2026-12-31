// Journal HTTP et masquage des données privées dans les adresses enregistrées.
import morgan from "morgan";
import dotenv from "dotenv";

dotenv.config();

// Les deux relais Nginx reprennent les mêmes libellés pour les familles de liens.
const LIENS_JOURNAL = /^(\/(?:api\/(?:auth\/(?:passerelle|reset-password|verify-email)|offres-stage\/publiques|suivi-stage\/p|push-tokens|documents\/verification)|(?:offres-stage|suivi-stage)\/p|reset-password|reinitialiser-mot-de-passe|verify-email|verifier-document))(?:[/?#].*)?$/i;
const AGENDA_ICS = /^\/api\/agenda\/[^/?#]+\.ics(?:[/?#].*)?$/i;

const CHEMIN_DEPOT = /^\/api\/(?:bibliotheque\/documents|devoirs\/[^/?]+\/(?:enonce|copie)|annonces\/[^/?]+\/piece-jointe|avis-stage\/[^/?]+\/photo|quiz-ia\/generations|studio-quiz\/(?:medias|ia\/generations))(?:\?|$)/i;

const CHEMIN_EVALUATIONS = /^\/api\/evaluations(?:[/?].*)?$/i;

// Le nom est décodé avant la comparaison : « ?%71=… » désigne aussi le paramètre « q ».
const PARAMETRES_MASQUES = new Set(["code", "token", "jeton", "c", "q", "recherche"]);
const nomDecode = (nom) => {
    try {
        return decodeURIComponent(nom.replace(/\+/g, " ")).replace(/\[.*$/s, "").trim().toLowerCase();
    } catch {
        return null;
    }
};
const masquerParametres = (url) =>
    url.replace(/([?&])([^=&#?]+)=[^&#]*/g, (entier, separateur, nom) => {
        const decode = nomDecode(nom);
        return decode === null || PARAMETRES_MASQUES.has(decode) ? `${separateur}${nom}=***` : entier;
    });

export const urlMasquee = (url = "") =>
    masquerParametres((CHEMIN_DEPOT.test(url) ? String(url).replace(/([?&](?:n|%6e)(?:o|%6f)(?:m|%6d)=)[^&#]*/gi, "$1***") : String(url))
        .replace(AGENDA_ICS, "/api/agenda/***.ics")
        .replace(LIENS_JOURNAL, "$1")
        .replace(CHEMIN_EVALUATIONS, "/api/evaluations")
        .replace(/^\/api\/questions-classe(?:[/?].*)?$/i, "/api/questions-classe")
        .replace(/^(\/api\/evenements\/[^/?]+\/fichiers\/[^/?]+\/?)\?.*$/i, "$1")
        .replace(/^(\/api\/projets-filiere(?:\/\d+)?(?:\/fichiers\/\d+)?)(?:[/?].*)?$/i, "$1"));

// Remplace le jeton « :url » de morgan pour tous les formats
morgan.token("url", (req) => urlMasquee(req.originalUrl || req.url));

/**
 * École de la requête dans chaque ligne de journal (lot ME-21 : journaux par école). Une seule école
 * par installation aujourd'hui : ETABLISSEMENT_NOM, ou « defaut » ; le contexte d'établissement
 * (D-03, ME-3a) posera req.etablissement.
 */
export const etablissementDe = (req) => req.etablissement?.nom ?? process.env.ETABLISSEMENT_NOM ?? "defaut";
morgan.token("etablissement", etablissementDe);

/**
 * Configuration du logger Morgan
 * Format différent selon l'environnement
 */

// Format pour le développement (plus détaillé)
const devFormat =
    ":method :url :status :response-time ms - :res[content-length]";

// Format pour la production (plus concis)
const prodFormat =
    ':remote-addr - :remote-user [:date[clf]] ":method :url HTTP/:http-version" :status :res[content-length] :response-time ms etablissement=:etablissement';

/**
 * Middleware de logging avec Morgan
 */
export const logger = morgan(
    process.env.NODE_ENV === "production" ? prodFormat : devFormat,
    {
        // Options de streaming (peut être personnalisé pour écrire dans un fichier)
        stream: process.stdout,
    }
);

export const journaliserErreurHttp = (req, statut, err) => {
    console.error("Erreur HTTP", {
        timestamp: new Date().toISOString(),
        method: req.method,
        url: urlMasquee(req.originalUrl || req.url),
        statut,
        etablissement: etablissementDe(req),
        ...(statut >= 500 && {
            erreur: {
                nom: err.name,
                ...(err.code != null && { code: err.code }),
                message: err.message,
                pile: err.stack,
            },
        }),
    });
};

/**
 * Logger pour les requêtes importantes
 */
export const requestLogger = (req, res, next) => {
    if (process.env.NODE_ENV === "development") {
        console.log(`📥 ${req.method} ${urlMasquee(req.originalUrl || req.url)}`);
    }
    next();
};
