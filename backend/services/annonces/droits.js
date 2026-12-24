// Rôle : déterminer les filières et groupes auxquels un compte peut écrire.
import { Op } from "sequelize";
import { EnseignementEnseignant, EnseignementGroupe } from "../../models/index.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { groupesANotifier } from "../planning/seances.js";
import { filieresDuResponsable } from "../planning/droits.js";

const unique = (valeurs) => [...new Set(valeurs.filter((v) => v !== null && v !== undefined))];

/** Groupes où l'enseignant fait cours, avec leurs sous-groupes (TD et TP d'une promotion). */
const groupesDeLEnseignant = async (idUser) => {
    const services = await EnseignementEnseignant.findAll({ where: { id_user: idUser, statut_service: { [Op.ne]: "refuse" } }, attributes: ["id_enseignement"] });
    if (!services.length) return [];
    const liens = await EnseignementGroupe.findAll({ where: { id_enseignement: unique(services.map((s) => s.id_enseignement)) }, attributes: ["id_groupe"] });
    return groupesANotifier(unique(liens.map((l) => l.id_groupe)));
};

/**
 * Ce que l'utilisateur peut viser. Administration : tout (`tout: true`). Enseignant : les filières
 * dont il est responsable (tous publics) et les groupes où il fait cours (étudiants seulement).
 */
export const droitsDe = async (user) => {
    if (user.role === "admin") return { tout: true };
    if (user.role !== "enseignant") throw new ErreurMetier("Réservé à l'administration et aux enseignants", 403);
    const [filieres, groupesCours] = await Promise.all([filieresDuResponsable(user.id_user), groupesDeLEnseignant(user.id_user)]);
    return { tout: false, filieres: new Set(filieres), groupesCours: new Set(groupesCours) };
};
