// Rôle : rattacher les services des enseignants aux portées de leurs cours.
import { Cours, CoursComposante, Enseignement, EnseignementEnseignant } from "../../models/index.js";
import { conditionPortee } from "../habilitations/portee.js";

// La portée d'un service suit la filière et le niveau du cours de sa composante.
export const composanteDansPortee = (condition) => ({
    model: CoursComposante,
    as: "composante",
    required: true,
    attributes: [],
    include: [{ model: Cours, as: "cours", required: true, attributes: [], where: condition }],
});

/** Vérifie qu'un service appartient à la portée du compte pour le droit donné. */
export const aUnServiceDansPortee = async (user, idUser, droit = "enseignants.disponibilite") => {
    const condition = await conditionPortee(user, { droit });
    const service = await EnseignementEnseignant.findOne({
        where: { id_user: idUser },
        include: [
            {
                model: Enseignement,
                as: "enseignement",
                required: true,
                attributes: [],
                include: condition ? [composanteDansPortee(condition)] : [],
            },
        ],
    });
    return Boolean(service);
};
