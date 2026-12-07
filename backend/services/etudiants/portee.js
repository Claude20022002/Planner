import { Appartenir, Etudiant, Filiere, Groupe } from "../../models/index.js";
import { droitSansPortee } from "../habilitations/matrice.js";
import { conditionPortee } from "../habilitations/portee.js";

/**
 * Portée des fiches d'étudiants (ADM-01, annexe R154 et R155) : le responsable pédagogique ne voit
 * que les étudiants de ses filières et niveaux, la scolarité, la direction et la vie scolaire
 * voient toute l'école. L'étudiant est situé par ses groupes (Appartenir), un groupe portant la
 * filière, le niveau et le cycle de la filière.
 */

/** Couples (filière, niveau) des groupes d'un étudiant, ou null s'il n'existe pas (§ 4.3). */
export const couplesDeLEtudiant = async (idUser) => {
    const id = Number(idUser) || 0;
    if (!(await Etudiant.findByPk(id, { attributes: ["id_user"] }))) return null;
    const lignes = await Appartenir.findAll({
        where: { id_user_etudiant: id },
        attributes: ["id_groupe"],
        include: [
            {
                model: Groupe,
                as: "groupe",
                attributes: ["id_filiere", "niveau"],
                required: false,
                include: [{ model: Filiere, as: "filiere", attributes: ["cycle"], required: false }],
            },
        ],
    });
    return lignes
        .filter((ligne) => ligne.groupe)
        .map((ligne) => ({ id_filiere: ligne.groupe.id_filiere, niveau: ligne.groupe.niveau, cycle: ligne.groupe.filiere?.cycle ?? null }));
};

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
