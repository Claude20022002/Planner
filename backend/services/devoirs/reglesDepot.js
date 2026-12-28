/**
 * Règles de dépôt d'un devoir fichier (COU-17) : types, poids et points à vérifier. Calculs seuls, sans base.
 * Une valeur vide (null) veut dire « ce que Planner accepte » : un devoir sans règle ne change pas.
 * Les points sont un rappel pour l'étudiant : le serveur ne sait pas les vérifier et ne le prétend pas.
 */
import { FAMILLES_DEPOT, POIDS_DEPOT_MO, POINTS_MAX, POINT_LONGUEUR_MAX, familleDe } from "../../../shared/devoirs/reglesDepot.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { TAILLE_MAX_DEVOIR, TYPES_FICHIER_DEVOIR } from "./fichiers.js";

const MO = 1024 * 1024;
const FAMILLES = Object.keys(FAMILLES_DEPOT);
const NOMS = { pdf: "PDF", word: "Word", powerpoint: "PowerPoint", image: "image" };
const vide = (valeur) => valeur === undefined || valeur === null;

const lireTypes = (types) => {
    if (vide(types)) return null;
    if (!Array.isArray(types) || !types.length) throw new ErreurMetier("Choisissez au moins un type de fichier", 400);
    if (types.some((t) => !FAMILLES.includes(t))) throw new ErreurMetier("Type de fichier inconnu", 400);
    const choisis = FAMILLES.filter((f) => types.includes(f));
    return choisis.length === FAMILLES.length ? null : choisis;
};

const lirePoids = (poids) => {
    if (vide(poids)) return null;
    if (!POIDS_DEPOT_MO.includes(poids)) throw new ErreurMetier(`Le poids maximal est ${POIDS_DEPOT_MO.slice(0, -1).join(", ")} ou ${POIDS_DEPOT_MO.at(-1)} Mo`, 400);
    return poids * MO >= TAILLE_MAX_DEVOIR ? null : poids;
};

const lirePoints = (points) => {
    if (vide(points)) return null;
    if (!Array.isArray(points) || points.some((p) => typeof p !== "string")) throw new ErreurMetier("Points à vérifier invalides", 400);
    const textes = points.map((p) => p.replace(/\s+/g, " ").trim()).filter(Boolean);
    if (textes.length > POINTS_MAX) throw new ErreurMetier(`${POINTS_MAX} points à vérifier au plus`, 400);
    if (textes.some((t) => t.length > POINT_LONGUEUR_MAX)) throw new ErreurMetier(`Un point à vérifier tient en ${POINT_LONGUEUR_MAX} caractères au plus`, 400);
    return textes.length ? textes : null;
};

/** Règles reçues, vérifiées et rangées comme les colonnes du devoir. */
export const lireReglesDepot = ({ types_acceptes, poids_max_mo, points_a_verifier } = {}) => ({
    types_acceptes: lireTypes(types_acceptes),
    poids_max_mo: lirePoids(poids_max_mo),
    points_a_verifier: lirePoints(points_a_verifier),
});

/** Règles d'un devoir, telles que les écrans les lisent. */
export const vueReglesDepot = (devoir) => ({
    types_acceptes: devoir.types_acceptes ?? null,
    poids_max_mo: devoir.poids_max_mo ?? null,
    points_a_verifier: devoir.points_a_verifier ?? null,
});

/** Vrai si au moins une règle est posée. */
export const aUneRegle = (regles) => Object.values(vueReglesDepot(regles)).some((valeur) => valeur !== null);

/** Ce qui vaut vraiment pour une copie : la règle du devoir, croisée avec les limites de Planner. */
export const limitesDe = (devoir, { types = TYPES_FICHIER_DEVOIR, tailleMax = TAILLE_MAX_DEVOIR } = {}) => {
    const permises = FAMILLES.filter((f) => FAMILLES_DEPOT[f].some((t) => types.includes(t)));
    const choisies = permises.filter((f) => devoir.types_acceptes?.includes(f));
    // Une règle dont Planner n'accepterait plus aucun type rendrait le devoir impossible à rendre : elle tombe
    const familles = choisies.length ? choisies : permises;
    return {
        familles,
        types: types.filter((t) => familles.includes(familleDe(t))),
        tailleMax: Math.min(tailleMax, (devoir.poids_max_mo ?? Infinity) * MO),
        points: devoir.points_a_verifier ?? [],
    };
};

/**
 * Vrai si `apres` demande plus qu'`avant` : un type retiré, un poids baissé ou un point ajouté.
 * Refusé après la publication. Corriger les mots d'un point ne resserre rien.
 */
export const resserre = (avant, apres) => {
    const [a, b] = [limitesDe(avant), limitesDe(apres)];
    return a.familles.some((f) => !b.familles.includes(f)) || b.tailleMax < a.tailleMax || b.points.length > a.points.length;
};

const liste = (familles) => {
    const noms = familles.map((f) => NOMS[f]);
    return noms.length > 1 ? `${noms.slice(0, -1).join(", ")} ou ${noms.at(-1)}` : noms[0];
};

/**
 * Raison de refuser une copie déjà vérifiée par Planner (type_mime confirmé par le contenu), ou null.
 * @param {{ type_mime: string, taille: number }} copie
 * @returns {{ status: number, code: string, message: string } | null}
 */
export const refusDeCopie = ({ type_mime: typeMime, taille }, limites) => {
    if (!limites.types.includes(typeMime)) return { status: 400, code: "TYPE_REFUSE", message: `Ce devoir accepte ${liste(limites.familles)}` };
    if (taille > limites.tailleMax) return { status: 413, code: "POIDS_REFUSE", message: `Ce devoir accepte ${limites.tailleMax / MO} Mo au plus` };
    return null;
};
