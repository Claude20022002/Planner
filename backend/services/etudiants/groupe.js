// Vérifie le groupe demandé pour un étudiant avant la moindre écriture, et pose son appartenance.
import { Appartenir, Groupe } from "../../models/index.js";

const ID_MAX = 2147483647;
const VIDES = [undefined, null, ""];
export const GROUPE_INCONNU = "Ce groupe n'existe pas";

const lireId = (valeur) => {
    if (typeof valeur === "string" && /^\d{1,10}$/.test(valeur.trim())) return Number(valeur);
    return typeof valeur === "number" ? valeur : NaN;
};

/** Rend { id } (null sans groupe demandé), ou { refus } si la valeur ne désigne aucun groupe. */
export const groupeDemande = async (valeur) => {
    if (VIDES.includes(valeur)) return { id: null };
    const id = lireId(valeur);
    if (!Number.isInteger(id) || id < 1 || id > ID_MAX) return { refus: GROUPE_INCONNU };
    return (await Groupe.findByPk(id, { attributes: ["id_groupe"] })) ? { id } : { refus: GROUPE_INCONNU };
};

export const placerDansGroupe = async (idEtudiant, idGroupe, transaction) => {
    if (!idGroupe) return;
    const lien = { id_user_etudiant: idEtudiant, id_groupe: idGroupe };
    await Appartenir.findOrCreate({ where: lien, defaults: lien, transaction });
};

/** L'ancienne classe n'est retirée qu'avec la pose de la nouvelle, dans la même transaction. */
export const changerDeGroupe = async (idEtudiant, idGroupe, transaction) => {
    await Appartenir.destroy({ where: { id_user_etudiant: idEtudiant }, transaction });
    await placerDansGroupe(idEtudiant, idGroupe, transaction);
};
