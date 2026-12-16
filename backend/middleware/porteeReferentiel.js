import { Appartenir, Filiere, Groupe } from "../models/index.js";
import { couvre } from "../services/habilitations/portee.js";
import { codesRoles, porteesDe } from "../services/habilitations/roles.js";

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

/** Couples des groupes d'un étudiant, ou null s'il n'appartient à aucun groupe. */
export const couplesDeLEtudiant = async (idEtudiant) => {
    const id = Number(idEtudiant);
    if (!Number.isInteger(id) || id <= 0) return null;
    const appartenances = await Appartenir.findAll({
        where: { id_user_etudiant: id },
        include: [{ model: Groupe, as: "groupe", include: [{ model: Filiere, as: "filiere", attributes: ["cycle"] }] }],
    });
    if (appartenances.length === 0) return null;
    return appartenances.map((appartenance) => ({
        id_filiere: appartenance.groupe?.id_filiere ?? null,
        niveau: appartenance.groupe?.niveau ?? null,
        cycle: appartenance.groupe?.filiere?.cycle ?? null,
    }));
};

/**
 * R30 (annexe) : « soi, personnel, ENS, INT », le personnel étant DIR, SCO, PED*, PLN, SAL, VIE.
 * Aucun droit nommé ne dit cette ligne et `etudiants.lire` exclurait les enseignants et les
 * intervenants que l'annexe admet : la garde lit donc les rôles, jamais `Users.role` (qui vaut
 * « personnel » pour la scolarité et fermerait la route à ceux qui la tiennent). Seul le rôle 4
 * agit dans une portée : pour lui, l'étudiant doit avoir au moins un groupe dans sa portée ; les
 * autres rôles de la ligne n'en ont pas, et le contrôle « ses élèves » d'un enseignant reste dans
 * l'espace de cours. Un étudiant hors portée reçoit 404, comme un étudiant inexistant.
 */
const SUIT_LES_ELEVES = ["direction", "scolarite", "resp_pedagogique", "resp_planification", "resp_salles", "vie_scolaire", "enseignant", "intervenant"];

const nonConnecte = (res) => res.status(401).json({ message: "Authentification requise", error: "Vous devez être connecté pour accéder à cette ressource" });

const refus = (res) => res.status(403).json({ message: "Accès refusé", error: "Votre rôle ne permet pas cette action", code: "DROIT_REQUIS" });

const introuvable = (res) => res.status(404).json({ message: "Ressource introuvable", error: "Ressource introuvable" });

export const exigerSuiviEleve = (idParam = "id_etudiant") => async (req, res, next) => {
    try {
        if (!req.user) return nonConnecte(res);
        const id = Number.parseInt(req.params[idParam], 10);
        if (Number.isInteger(id) && id === req.user.id_user) return next();
        const roles = codesRoles(req.user);
        if (!roles.some((code) => SUIT_LES_ELEVES.includes(code))) return refus(res);
        if (!roles.includes("resp_pedagogique")) return next();
        const couples = await couplesDeLEtudiant(req.params[idParam]);
        const portees = porteesDe(req.user, "resp_pedagogique");
        const dansSaPortee = couples !== null && couples.some((couple) => portees.some((portee) => couvre(portee, couple)));
        return dansSaPortee ? next() : introuvable(res);
    } catch (erreur) {
        return next(erreur);
    }
};
