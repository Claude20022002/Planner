/** Contrôles d'un dépôt de support avant lecture, et lecture bornée de son formulaire. */
import { lireDepot } from "../../utils/depotFichier.js";
import { DELAIS_DEPOT, DEPOT_DEJA_EN_COURS, compteDe } from "../../utils/placesDepot.js";
import { detecterType, normaliserType } from "../../utils/fichiers.js";
import { repondreErreurPlanning } from "../../utils/erreursPlanning.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { TYPES_FICHIER_DOCUMENT } from "../bibliotheque/fichiers.js";
import { TAILLE_MAX_DEPOT } from "./studylib.js";
import { stockageNatif } from "./documentsCours.js";

/**
 * Dépôt d'un fichier dans une classe (contrat docs/api/espace-cours.md, § 2). Ordre imposé : le
 * droit sur la cible, la longueur annoncée, puis seulement la lecture du corps. En chemin historique,
 * le corps n'est pas lu ici : studylib.js le transmet en flux. En chemin natif, il est lu en mémoire,
 * borné à 21 Mo enveloppe comprise (lireDepot), puis décodé par le lecteur multipart de Node.
 */

/**
 * Borne des dépôts natifs en cours (question 8 du plan, décision du chef du 12 déc.) : chacun garde
 * son corps en mémoire, 21 Mo au plus, puis le décode. Au plus 2 à la fois pour une instance du
 * serveur (compteur du processus), 429 au-delà, et un seul par compte : personne ne prend les deux
 * places. Le chemin historique, en flux, n'est pas borné.
 */
const DEPOTS_NATIFS_MAX = 2;
let enCours = 0;
const comptes = new Set();

/** Nombre de dépôts natifs en cours (lu par les tests). */
export const depotsNatifsEnCours = () => enCours;

/**
 * Prend une place et la rend une seule fois, à la fin de la réponse ou à la coupure du client.
 * Toute erreur ultérieure (next(err) compris) finit par une réponse ou une coupure : la place revient.
 */
const prendrePlace = (req, res) => {
    const compte = compteDe(req);
    if (comptes.has(compte)) throw new ErreurMetier(DEPOT_DEJA_EN_COURS.message, 429, DEPOT_DEJA_EN_COURS.code);
    if (enCours >= DEPOTS_NATIFS_MAX) throw new ErreurMetier("Trop de dépôts en cours sur le serveur : réessayez dans une minute.", 429, "DEPOTS_EN_COURS");
    enCours += 1;
    comptes.add(compte);
    let rendue = false;
    const rendre = () => {
        if (rendue) return;
        rendue = true;
        res.off("finish", rendre);
        res.off("close", rendre);
        enCours -= 1;
        comptes.delete(compte);
    };
    res.once("finish", rendre);
    res.once("close", rendre);
};

/**
 * Premier maillon : `cibleDe(req)` vérifie le droit (404 sinon) et rend la cible, gardée dans
 * `req.depotCours` avec le chemin de stockage. Puis la longueur et la forme du corps, et en chemin
 * natif une place parmi les dépôts en cours, avant toute lecture du corps.
 */
export const preparerDepot = (cibleDe) => async (req, res, next) => {
    try {
        const cible = await cibleDe(req);
        if (res.destroyed) return;
        const taille = Number(req.get("Content-Length"));
        if (!req.get("Content-Length") || !Number.isFinite(taille) || taille <= 0) throw new ErreurMetier("Taille du fichier inconnue", 411);
        if (taille > TAILLE_MAX_DEPOT) throw new ErreurMetier("Fichier trop volumineux (20 Mo au plus)", 413);
        if (normaliserType(req.get("Content-Type")) !== "multipart/form-data") throw new ErreurMetier("Formulaire de dépôt attendu", 400);
        const natif = stockageNatif();
        if (natif) prendrePlace(req, res);
        req.depotCours = { ...cible, natif };
        next();
    } catch (erreur) {
        try {
            repondreErreurPlanning(res, erreur);
        } catch (autre) {
            next(autre);
        }
    }
};

const lireCorps = lireDepot({
    types: ["multipart/form-data"],
    tailleMax: TAILLE_MAX_DEPOT,
    libelle: "20 Mo au plus",
    messageTypeRefuse: "Formulaire de dépôt attendu",
    delaiLecture: {
        inactiviteMs: 120_000,
        totalMs: 600_000,
        debitMinimal: DELAIS_DEPOT.debitMinimal,
        message: "L’envoi du support s’est interrompu. Réessayez quand la connexion est stable.",
        code: "DELAI_LECTURE_DEPOT",
    },
});

/** Second maillon : en chemin natif seulement, lit le corps borné (corps compressé ou tronqué : 400). */
export const lireCorpsNatif = (req, res, next) => (req.depotCours?.natif ? lireCorps(req, res, next) : next());

const titreDuNom = (nom) => String(nom ?? "").replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim();

/**
 * Décode le formulaire lu : un seul `file`, au plus un `title`. Un fichier sans type ou en
 * `application/octet-stream` prend le type que révèle son contenu ; le contrôle complet du fichier
 * (type, signature, 20 Mo) est fait par la Bibliothèque. Rend { titre, fichier }.
 */
export const formulaireDepot = async (req) => {
    let donnees;
    try {
        donnees = await new Response(req.body, { headers: { "Content-Type": req.get("Content-Type") } }).formData();
    } catch {
        throw new ErreurMetier("Formulaire de dépôt illisible", 400);
    } finally {
        req.body = null;
    }
    const fichiers = donnees.getAll("file");
    const titres = donnees.getAll("title");
    if (fichiers.length !== 1 || typeof fichiers[0] === "string") throw new ErreurMetier("Joignez un seul fichier (champ « file »)", 400);
    if (titres.length > 1 || titres.some((titre) => typeof titre !== "string")) throw new ErreurMetier("Un seul titre (champ « title »)", 400);

    const fichier = fichiers[0];
    const contenu = Buffer.from(await fichier.arrayBuffer());
    const declare = normaliserType(fichier.type);
    const type = ["", "application/octet-stream"].includes(declare) ? detecterType(contenu, TYPES_FICHIER_DOCUMENT) ?? declare : declare;
    const titre = String(titres[0] ?? "").trim().slice(0, 200) || titreDuNom(fichier.name).slice(0, 200) || "Document";
    return { titre, fichier: { contenu, type, nom: fichier.name } };
};
