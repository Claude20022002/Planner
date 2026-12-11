import { Cours, CoursComposante, Enseignement, EnseignementEnseignant } from "../../models/index.js";
import { droitSansPortee } from "../habilitations/matrice.js";
import { conditionPortee } from "../habilitations/portee.js";

/**
 * Portée des fiches d'enseignants pour la charge (ADM-01, annexe R107 : « filtrée à la portée »).
 * Un enseignant appartient aux filières et niveaux de ses cours, par ses services : enseignement
 * (composante d'un cours) × enseignant.
 */

/**
 * Comptes enseignants dont au moins un service porte un cours de la portée du droit : null pour un
 * compte sans limite de portée (direction, portée école), sinon l'ensemble des id_user — vide pour
 * un compte sans portée, qui ne voit alors aucune charge.
 */
export const enseignantsDansPortee = async (user, droit) => {
    if (droitSansPortee(user, droit)) return null;
    const condition = await conditionPortee(user, { droit });
    if (!condition) return null;
    const services = await EnseignementEnseignant.findAll({
        attributes: ["id_user"],
        include: [
            {
                model: Enseignement,
                as: "enseignement",
                required: true,
                attributes: ["id_enseignement"],
                include: [
                    {
                        model: CoursComposante,
                        as: "composante",
                        required: true,
                        attributes: ["id_composante"],
                        include: [{ model: Cours, as: "cours", required: true, attributes: ["id_cours"], where: condition }],
                    },
                ],
            },
        ],
    });
    return new Set(services.map((service) => service.id_user));
};
