/** Contrôles d'un dépôt de support avant lecture, et lecture bornée de son formulaire. */
import { lireDepot } from "../../utils/depotFichier.js";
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
 * Premier maillon : `cibleDe(req)` vérifie le droit (404 sinon) et rend la cible, gardée dans
 * `req.depotCours` avec le chemin de stockage. Puis la longueur et la forme du corps.
 */
export const preparerDepot = (cibleDe) => async (req, res, next) => {
    try {
        const cible = await cibleDe(req);
        const taille = Number(req.get("Content-Length"));
        if (!req.get("Content-Length") || !Number.isFinite(taille) || taille <= 0) throw new ErreurMetier("Taille du fichier inconnue", 411);
        if (taille > TAILLE_MAX_DEPOT) throw new ErreurMetier("Fichier trop volumineux (20 Mo au plus)", 413);
        if (normaliserType(req.get("Content-Type")) !== "multipart/form-data") throw new ErreurMetier("Formulaire de dépôt attendu", 400);
        req.depotCours = { ...cible, natif: stockageNatif() };
        next();
    } catch (erreur) {
        try {
            repondreErreurPlanning(res, erreur);
        } catch (autre) {
            next(autre);
        }
    }
};

const lireCorps = lireDepot({ types: ["multipart/form-data"], tailleMax: TAILLE_MAX_DEPOT, libelle: "20 Mo au plus", messageTypeRefuse: "Formulaire de dépôt attendu" });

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
