// Règles de saisie, consultation et gestion des liens propres à l'école du compte.
import { randomUUID } from "node:crypto";
import { Op } from "sequelize";
import { BORNES_LIENS, PUBLICS_LIENS, normaliserAdresseLien } from "../../../shared/liensBibliotheque.js";
import { LienBibliotheque } from "../../models/index.js";
import { FORME_UID } from "../../models/bibliotheque.js";
import { createPaginationResponse } from "../../utils/paginationHelper.js";
import { codesRoles } from "../habilitations/roles.js";
import { ErreurMetier } from "../planning/enseignements.js";

const erreurChamp = (champ, message) => new ErreurMetier(message, 400, `LIEN_${champ.toUpperCase()}_INVALIDE`);
const introuvable = () => new ErreurMetier("Lien introuvable", 404);

const lireTitre = (valeur) => {
    const titre = typeof valeur === "string" ? valeur.trim() : "";
    if (!titre || titre.length > BORNES_LIENS.titre) throw erreurChamp("titre", "Saisissez un titre de 200 caractères au plus.");
    return titre;
};

const lireAdresse = (valeur) => {
    const adresse = normaliserAdresseLien(valeur);
    if (!adresse) throw erreurChamp("adresse", "Saisissez une adresse HTTPS de 2 048 caractères au plus, sans identifiants.");
    return adresse;
};

const lireDescription = (valeur) => {
    if (valeur === null) return null;
    if (typeof valeur !== "string" || valeur.length > BORNES_LIENS.description) throw erreurChamp("description", "La description tient en 2 000 caractères au plus.");
    return valeur.trim() || null;
};

const lirePublic = (valeur) => {
    if (!PUBLICS_LIENS.includes(valeur)) throw erreurChamp("public", "Choisissez un public dans la liste.");
    return valeur;
};

const lireActif = (valeur) => {
    if (typeof valeur !== "boolean") throw erreurChamp("etat", "Indiquez si le lien est actif.");
    return valeur;
};

const CHAMPS = new Map(Object.entries({ titre: lireTitre, adresse: lireAdresse, description: lireDescription, public_vise: lirePublic, actif: lireActif }));

/** Vérifie les champs autorisés et normalise les valeurs d'une création ou d'une modification. */
export const validerLien = (corps, modification = false) => {
    if (!corps || Object.getPrototypeOf(corps) !== Object.prototype) throw new ErreurMetier("Saisissez les informations du lien.", 400);
    const entrees = Object.entries(corps);
    if (!entrees.length || entrees.some(([champ]) => !CHAMPS.has(champ) || (!modification && champ === "actif"))) {
        throw new ErreurMetier("Vérifiez les champs transmis pour ce lien.", 400);
    }
    if (!modification) {
        for (const champ of ["titre", "adresse", "public_vise"]) {
            if (!Object.hasOwn(corps, champ)) CHAMPS.get(champ)(undefined);
        }
    }
    return Object.fromEntries(entrees.map(([champ, valeur]) => [champ, CHAMPS.get(champ)(valeur)]));
};

const paginationDe = ({ page = "1", limit = "25" }) => {
    const valide = (nombre) => typeof nombre === "string" && /^[1-9]\d*$/.test(nombre) && Number.isSafeInteger(Number(nombre));
    if (!valide(page) || !valide(limit) || Number(limit) > 50 || !Number.isSafeInteger((Number(page) - 1) * Number(limit))) {
        throw new ErreurMetier("La page et la limite doivent être des entiers positifs, avec 50 liens au plus par page.", 400);
    }
    return { page: Number(page), limit: Number(limit) };
};

const publicsDe = (compte) => {
    const roles = codesRoles(compte);
    const enseigne = roles.includes("enseignant") || roles.includes("intervenant");
    return ["tous", ...(roles.includes("etudiant") ? ["etudiants"] : []), ...(enseigne ? ["enseignants"] : [])];
};

const vue = (lien, gestion = false) => ({
    uid: lien.uid,
    titre: lien.titre,
    adresse: lien.adresse,
    description: lien.description,
    public_vise: lien.public_vise,
    ...(gestion ? { actif: lien.actif, cree_le: lien.createdAt, modifie_le: lien.updatedAt } : {}),
});

/** Applique le filtre de public avant de calculer le total et la page affichée. */
export const listerLiens = async (compte, parametres, gestion = false) => {
    const { page, limit } = paginationDe(parametres);
    const where = gestion ? {} : { actif: true, public_vise: { [Op.in]: publicsDe(compte) } };
    const { rows, count } = await LienBibliotheque.findAndCountAll({ where, limit, offset: (page - 1) * limit, order: [["titre", "ASC"], ["uid", "ASC"]] });
    return createPaginationResponse(rows.map((lien) => vue(lien, gestion)), count, page, limit);
};

/** Publie un lien dans la base d'école du contexte de la requête. */
export const creerLien = async (corps) => vue(await LienBibliotheque.create({ ...validerLien(corps), uid: randomUUID(), actif: true }), true);

/** Ne touche que les champs transmis pour le lien dans la base courante. */
export const modifierLien = async (uid, corps) => {
    if (!FORME_UID.test(uid)) throw introuvable();
    const lien = await LienBibliotheque.findOne({ where: { uid } });
    if (!lien) throw introuvable();
    await lien.update(validerLien(corps, true));
    return vue(lien, true);
};
