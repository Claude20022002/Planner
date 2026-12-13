// Rattachements utilisés par les annonces et par les fichiers du calendrier.
import { Groupe } from "../../models/index.js";
import { aujourdhui } from "../planning/affectationRules.js";
import { groupesAuCampus } from "../planning/campusDesSeances.js";
import { ancetres, avecDescendants } from "../planning/groupes.js";

/** Groupes directement visés, avant d'inclure les TD et TP. */
export const racinesDeLaCible = async ({ portee, id_cible, niveau }, transaction) => {
    if (portee === "groupe") return [id_cible];
    if (portee === "campus") return groupesAuCampus(id_cible, aujourdhui(), 30, transaction);
    const where = { id_filiere: id_cible };
    if (portee === "niveau") where.niveau = niveau;
    return (await Groupe.findAll({ where, attributes: ["id_groupe"], transaction })).map((g) => g.id_groupe);
};

/** Groupes couverts par la cible et leurs sous-groupes ; null pour toute l'école. */
export const groupesDeLaCible = async (cible, transaction) => {
    if (cible.portee === "etablissement") return null;
    const racines = await racinesDeLaCible(cible, transaction);
    return racines.length ? avecDescendants(racines, transaction) : [];
};

/** Groupes dont un enseignant intervient dans la cible (dont le CM parent d'un TD). */
export const groupesParentsInclus = async (groupes, transaction) => {
    const cibles = await Groupe.findAll({ where: { id_groupe: groupes }, attributes: ["id_groupe", "id_filiere"], transaction });
    const filieres = [...new Set(cibles.map((g) => g.id_filiere).filter((id) => id != null))];
    const famille = await Groupe.findAll({
        where: { id_filiere: filieres }, attributes: ["id_groupe", "id_groupe_parent", "id_filiere"], transaction,
    });
    const parId = new Map(famille.map((g) => [g.id_groupe, g]));
    const lignee = cibles.flatMap((g) => [g.id_groupe, ...ancetres(parId.get(g.id_groupe) ?? g, parId).map((a) => a.id_groupe)]);
    return { filieres, groupes: [...new Set(lignee)] };
};
