import { Op } from "sequelize";
import { STATUTS_DOCUMENT, TYPES_DOCUMENT } from "../../models/bibliotheque.js";
import { ErreurMetier } from "../planning/enseignements.js";

/**
 * Lecture des filtres des listes de la Bibliothèque (BIB-06, contrat docs/api/bibliotheque.md, § 5) :
 * pagination, recherche, filtres et tri. Une valeur hors de sa table est une 400, jamais un filtre
 * silencieusement ignoré — un écran qui se trompe doit le savoir.
 */

export const PAR_PAGE = 12;
const PAGE_MAX = 50;
const RECHERCHE_MIN = 2;
const RECHERCHE_MAX = 100;

const TRIS = {
    recent: [["createdAt", "DESC"], ["id_document", "DESC"]],
    note: [["note_moyenne", "DESC"], ["nombre_notes", "DESC"], ["createdAt", "DESC"]],
    telechargements: [["telechargements", "DESC"], ["createdAt", "DESC"]],
    titre: [["titre", "ASC"]],
};

const present = (valeur) => valeur !== undefined && valeur !== null && valeur !== "";

/** Page et taille de page ; hors des bornes, 400. */
export const pages = (filtres = {}) => {
    const page = present(filtres.page) ? Number(filtres.page) : 1;
    if (!Number.isInteger(page) || page < 1) throw new ErreurMetier("Page : un entier à partir de 1", 400);
    const limit = present(filtres.limit) ? Number(filtres.limit) : PAR_PAGE;
    if (!Number.isInteger(limit) || limit < 1 || limit > PAGE_MAX) throw new ErreurMetier(`Limit : un entier de 1 à ${PAGE_MAX}`, 400);
    return { page, limit, offset: (page - 1) * limit };
};

/** Un entier facultatif ; absent, il rend null. */
export const entier = (valeur, message, min = 1, max = Number.MAX_SAFE_INTEGER) => {
    if (!present(valeur)) return null;
    const nombre = Number(valeur);
    if (!Number.isInteger(nombre) || nombre < min || nombre > max) throw new ErreurMetier(message, 400);
    return nombre;
};

/** Le motif de recherche sur le titre ou la description ; % et _ tapés sont cherchés tels quels. */
const recherche = (q) => {
    if (!present(q)) return null;
    const texte = String(q).trim();
    if (texte.length < RECHERCHE_MIN || texte.length > RECHERCHE_MAX) throw new ErreurMetier(`Recherche : de ${RECHERCHE_MIN} à ${RECHERCHE_MAX} caractères`, 400);
    const motif = `%${texte.replace(/[\\%_]/g, "\\$&")}%`;
    return { [Op.or]: [{ titre: { [Op.like]: motif } }, { description: { [Op.like]: motif } }] };
};

/**
 * Conditions communes aux listes : portée « ecole » toujours, le statut demandé s'il y en a un,
 * puis les filtres facultatifs (type, cours, année, recherche). Une liste qui impose son statut
 * l'écrit après, sans passer par ici.
 */
export const conditions = (filtres = {}) => {
    const where = { portee: "ecole" };
    if (present(filtres.statut)) {
        const demande = String(filtres.statut);
        if (!STATUTS_DOCUMENT.includes(demande)) throw new ErreurMetier(`Statut : ${STATUTS_DOCUMENT.join(", ")}`, 400);
        where.statut = demande;
    }
    if (present(filtres.type)) {
        const type = String(filtres.type);
        if (!TYPES_DOCUMENT.includes(type)) throw new ErreurMetier(`Type de document : ${TYPES_DOCUMENT.join(", ")}`, 400);
        where.type = type;
    }
    const idCours = entier(filtres.id_cours, "Le cours : un entier");
    if (idCours !== null) where.id_cours = idCours;
    const annee = entier(filtres.annee, "L'année : un entier de 2000 à 2100", 2000, 2100);
    if (annee !== null) where.annee_concernee = annee;
    const cherche = recherche(filtres.q);
    if (cherche) Object.assign(where, cherche);
    return where;
};

/** L'ordre demandé ; absent, du plus récent au plus ancien. */
export const ordre = (tri) => {
    if (!present(tri)) return TRIS.recent;
    const demande = String(tri);
    if (!Object.hasOwn(TRIS, demande)) throw new ErreurMetier(`Tri : ${Object.keys(TRIS).join(", ")}`, 400);
    return TRIS[demande];
};

/** La filière demandée, pour l'inclusion du cours ; null si elle n'est pas filtrée. */
export const filiere = (filtres = {}) => entier(filtres.id_filiere, "La filière : un entier");
