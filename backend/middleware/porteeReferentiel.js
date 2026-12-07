import { Filiere } from "../models/index.js";

/**
 * Résolveurs de portée du référentiel (ADM-01, lot c2a, annexe adm-01-routes.md R44 à R200).
 * `exigerPortee` attend des couples { id_filiere, niveau, cycle } : les résolveurs de
 * services/planning/resolveursFiliere.js rendent une filière (ou une liste de filières, pour une
 * fusion d'enseignements), d'où ces adaptateurs. Le cycle se lit dans la filière, jamais dans le
 * corps de la requête.
 */

/** Couples d'une filière, ou null si elle n'existe pas (l'objet introuvable donne un 404). */
export const couplesDeLaFiliere = async (idFiliere, niveau = null) => {
    const id = Number(idFiliere);
    if (!Number.isInteger(id) || id <= 0) return null;
    const filiere = await Filiere.findByPk(id, { attributes: ["id_filiere", "cycle"] });
    return filiere ? [{ id_filiere: filiere.id_filiere, niveau: niveau ?? null, cycle: filiere.cycle }] : null;
};

/** Filière demandée dans le corps (création d'un cours ou d'un groupe), avec son niveau. */
export const couplesDuCorps = (req) => couplesDeLaFiliere(req.body?.id_filiere, req.body?.niveau ?? null);

/**
 * Couples de l'objet visé, retrouvés par un résolveur de services/planning/resolveursFiliere.js :
 * `undefined` (objet introuvable) et une liste vide donnent null, donc 404 hors portée comme un
 * objet absent ; une liste (fusion d'enseignements) exige que toutes ses filières soient couvertes.
 */
export const couplesDeLaFiliereDe = (resoudreFiliere) => async (req) => {
    const resultat = await resoudreFiliere(req);
    if (resultat === undefined || resultat === null) return null;
    const ids = [...new Set([resultat].flat().filter((id) => id !== null && id !== undefined))];
    if (ids.length === 0) return null;
    const couples = await Promise.all(ids.map((id) => couplesDeLaFiliere(id)));
    if (couples.some((liste) => liste === null)) return null;
    return couples.flat();
};
