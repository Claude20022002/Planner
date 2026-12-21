// Rôle : limiter les appartenances des étudiants aux groupes couverts par le droit.
import { Groupe } from "../../models/index.js";
import { droitSansPortee } from "../habilitations/matrice.js";
import { conditionPortee } from "../habilitations/portee.js";

/**
 * Portée des fiches d'étudiants (ADM-01, annexe R154 et R155) : le responsable pédagogique ne voit
 * que les étudiants de ses filières et niveaux, la scolarité, la direction et la vie scolaire
 * voient toute l'école. L'étudiant est situé par ses groupes (Appartenir), un groupe portant la
 * filière, le niveau et le cycle de la filière.
 */

/**
 * Groupes dont les étudiants sont dans la portée du droit : null pour un compte sans limite de
 * portée (scolarité, direction, vie scolaire, portée école), sinon la liste — vide pour un compte
 * sans portée, qui ne voit alors aucun étudiant.
 */
export const groupesDansPortee = async (user, droit) => {
    if (droitSansPortee(user, droit)) return null;
    const condition = await conditionPortee(user, { droit });
    if (!condition) return null;
    const groupes = await Groupe.findAll({ where: condition, attributes: ["id_groupe"] });
    return groupes.map((groupe) => groupe.id_groupe);
};
