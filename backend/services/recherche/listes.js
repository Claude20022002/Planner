/**
 * Recherche et tri des listes paginées des comptes et des étudiants (fix-recherche-comptes) : le
 * serveur cherche sur toute la liste, et non le site sur la seule page affichée. Fonctions pures,
 * qui rendent des morceaux de requête Sequelize, toujours paramétrés.
 */
import { Op } from "sequelize";

const LONGUEUR_MAX = 100;

/** Motif LIKE « contient » ; `\`, `%` et `_` tapés sont pris littéralement. null si rien à chercher. */
export const motifRecherche = (q) => {
    const texte = typeof q === "string" ? q.trim().slice(0, LONGUEUR_MAX) : "";
    return texte ? `%${texte.replace(/[\\%_]/g, "\\$&")}%` : null;
};

const contient = (colonnes, q) => {
    const motif = motifRecherche(q);
    return motif ? { [Op.or]: colonnes.map((colonne) => ({ [colonne]: { [Op.like]: motif } })) } : {};
};

/** Condition sur les comptes : nom, prénom, identifiant ou e-mail ; vide sans recherche. */
export const filtreComptes = (q) => contient(["nom", "prenom", "identifiant", "email"], q);

/** Condition sur les étudiants : nom et prénom de leur compte, ou numéro ; vide sans recherche. */
export const filtreEtudiants = (q) => contient(["$user.nom$", "$user.prenom$", "numero_etudiant"], q);

// Colonnes que la page Utilisateurs permet de trier : jamais une colonne lue telle quelle de la requête
const TRIS_COMPTES = ["nom", "prenom", "identifiant", "email"];

/** Ordre des comptes : une colonne de la liste fermée, puis id_user pour une pagination stable. */
export const ordreComptes = (tri, sens) => {
    if (!TRIS_COMPTES.includes(tri)) return [["id_user", "DESC"]];
    const direction = sens === "desc" ? "DESC" : "ASC";
    return [[tri, direction], ["id_user", direction]];
};
