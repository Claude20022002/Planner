import { Op } from "sequelize";
import { CYCLES } from "../../config/referentiel.js";
import { Cours, Filiere, Groupe } from "../../models/index.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { porteesDuDroit } from "./matrice.js";

/**
 * Portée des rôles 4, 9 et 11 (ADM-01, § 4.3 du plan). Un objet se ramène à des couples (filière,
 * niveau) ; il est dans la portée si **chacun** de ses couples est couvert par une des portées du
 * rôle qui donne le droit : chaque rôle a ses propres portées, le rôle 4 d'une filière ne prête pas
 * la sienne au rôle 9 d'une autre. Refus par défaut : sans portée, ou sans couple pour un objet,
 * seule la portée école couvre. Une portée est lue dans la base de l'école courante : jamais celle
 * d'une autre.
 */

/** Vérifie et réduit une portée saisie à ses seuls champs utiles. */
export const normaliserPortee = ({ role = "resp_pedagogique", type, id_filiere = null, niveau = null, cycle = null } = {}) => {
    const invalide = (message) => new ErreurMetier(message, 400, "portee_invalide");
    const idFiliere = id_filiere == null ? null : Number(id_filiere);
    switch (type) {
        case "ecole":
            return { role, type, id_filiere: null, niveau: null, cycle: null };
        case "filiere":
            if (!Number.isInteger(idFiliere) || idFiliere <= 0) throw invalide("Portée « filière » sans filière");
            return { role, type, id_filiere: idFiliere, niveau: null, cycle: null };
        case "filiere_niveau": {
            const nomNiveau = String(niveau ?? "").trim();
            if (!Number.isInteger(idFiliere) || idFiliere <= 0 || !nomNiveau) throw invalide("Portée « filière et niveau » incomplète");
            // La colonne est un VARCHAR(255) : un niveau plus long serait une erreur de base (500)
            if (nomNiveau.length > 255) throw invalide("Portée « filière et niveau » : niveau trop long");
            return { role, type, id_filiere: idFiliere, niveau: nomNiveau, cycle: null };
        }
        case "cycle":
            if (!CYCLES.includes(cycle)) throw invalide("Portée « cycle » : cycle inconnu");
            return { role, type, id_filiere: null, niveau: null, cycle };
        default:
            throw invalide("Type de portée inconnu");
    }
};

/** Une portée couvre-t-elle un couple { id_filiere, niveau, cycle } ? */
export const couvre = (portee, couple) => {
    switch (portee.type) {
        case "ecole":
            return true;
        case "filiere":
            return couple.id_filiere != null && Number(portee.id_filiere) === Number(couple.id_filiere);
        case "filiere_niveau":
            return couple.id_filiere != null && Number(portee.id_filiere) === Number(couple.id_filiere) && String(portee.niveau) === String(couple.niveau ?? "");
        case "cycle":
            return couple.cycle != null && portee.cycle === couple.cycle;
        default:
            return false;
    }
};

/** Tous les couples de l'objet sont dans la portée du compte (un objet sans couple : portée école seule). */
export const couplesDansPortee = (portees, couples) => {
    if (portees.some((p) => p.type === "ecole")) return true;
    if (!couples || couples.length === 0) return false;
    return couples.every((c) => portees.some((p) => couvre(p, c)));
};

/**
 * L'objet est-il dans la portée qui compte pour ce droit ? Seules comptent les portées des rôles
 * qui donnent le droit (§ 4.3). Le droit est obligatoire : sans lui, la portée serait l'union des
 * rôles du compte, et le rôle 4 prêterait sa portée au rôle 9.
 */
export const objetDansPortee = (user, couples, droit) => {
    if (!droit) throw new Error("objetDansPortee exige le droit : chaque rôle n'agit que dans ses propres portées (§ 4.3)");
    return couplesDansPortee(porteesDuDroit(user, droit), couples);
};

const coupleDe = (objet) => ({ id_filiere: objet.id_filiere ?? null, niveau: objet.niveau ?? null, cycle: objet.filiere?.cycle ?? null });
const avecFiliere = [{ model: Filiere, as: "filiere", attributes: ["id_filiere", "cycle"], required: false }];

/** Couples d'un groupe, ou null s'il n'existe pas. */
export const couplesDuGroupe = async (idGroupe, { transaction } = {}) => {
    const groupe = await Groupe.findByPk(Number(idGroupe) || 0, { attributes: ["id_groupe", "id_filiere", "niveau"], include: avecFiliere, transaction });
    return groupe ? [coupleDe(groupe)] : null;
};

/** Couples d'un cours, ou null s'il n'existe pas. */
export const couplesDuCours = async (idCours, { transaction } = {}) => {
    const cours = await Cours.findByPk(Number(idCours) || 0, { attributes: ["id_cours", "id_filiere", "niveau"], include: avecFiliere, transaction });
    return cours ? [coupleDe(cours)] : null;
};

/**
 * Condition Sequelize qui limite une liste à la portée du compte pour ce droit (§ 4.3) : null pour
 * la portée école (pas de filtre) ; une condition qui ne retient rien pour un compte sans portée.
 * Le droit est obligatoire, comme dans `objetDansPortee` : sans lui, la portée serait l'union des
 * rôles du compte, et le rôle 4 prêterait sa portée au rôle 9.
 */
export const conditionPortee = async (user, { droit = null, champFiliere = "id_filiere", champNiveau = "niveau" } = {}) => {
    if (!droit) throw new Error("conditionPortee exige le droit : chaque rôle n'agit que dans ses propres portées (§ 4.3)");
    const portees = porteesDuDroit(user, droit);
    if (portees.some((p) => p.type === "ecole")) return null;
    const cycles = [...new Set(portees.filter((p) => p.type === "cycle").map((p) => p.cycle))];
    const filieresDeCycle = cycles.length ? (await Filiere.findAll({ where: { cycle: cycles }, attributes: ["id_filiere"] })).map((f) => f.id_filiere) : [];
    const filieres = [...new Set([...portees.filter((p) => p.type === "filiere").map((p) => p.id_filiere), ...filieresDeCycle])];
    const ou = portees.filter((p) => p.type === "filiere_niveau").map((p) => ({ [champFiliere]: p.id_filiere, [champNiveau]: p.niveau }));
    if (filieres.length) ou.push({ [champFiliere]: filieres });
    // IN () vide : ne retient aucune ligne (refus par défaut)
    return ou.length ? { [Op.or]: ou } : { [champFiliere]: [] };
};
