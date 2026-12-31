/**
 * Classe d'un questionnaire non noté (QJE-14c, écart E7) : une seule règle, celle de l'année en cours,
 * pour prévenir, compter et laisser répondre. Même périmètre que `groupesDeLAnnee`, lu dans l'autre
 * sens : du groupe vers ses étudiants.
 */
import { Appartenir, Groupe, Users } from "../../models/index.js";
import { filtrerParAnnee, groupesDeLAnnee } from "../annees/annees.js";
import { avecDescendants } from "../planning/groupes.js";

/** Identifiants des étudiants actifs du groupe et de ses sous-groupes, pour l'année en cours. */
export const etudiantsDuGroupe = async (idGroupe) => {
    if (!idGroupe) return [];
    const famille = await Groupe.findAll({ where: { id_groupe: await avecDescendants([idGroupe]) }, attributes: ["id_groupe", "id_annee"], raw: true });
    const retenus = (await filtrerParAnnee(famille)).map((g) => g.id_groupe);
    if (!retenus.length) return [];
    const liens = await Appartenir.findAll({ where: { id_groupe: retenus }, attributes: ["id_user_etudiant"], raw: true });
    if (!liens.length) return [];
    const ids = [...new Set(liens.map((l) => l.id_user_etudiant))];
    return (await Users.findAll({ where: { id_user: ids, role: "etudiant", actif: true }, attributes: ["id_user"], raw: true })).map((u) => u.id_user);
};

/** Groupes de l'étudiant (les siens et leurs parents) dont il peut remplir les questionnaires. */
export const groupesDuRepondant = (user) => groupesDeLAnnee(user.id_user);
