// Rôle : dire à un étudiant quand une salle est occupée par une séance, sans dire par qui ni pour quoi.
import { Affectation, Creneau } from "../../models/index.js";
import { STATUTS_SEANCE_ACTIFS } from "./occupations.js";
import { appliquerRamadan } from "./ramadan.js";

/** Horaires occupés d'une salle, un par séance active : `[{ date_seance, heure_debut, heure_fin }]`, dans l'ordre. */
export const occupationDeLaSalle = async (idSalle, dates = {}) => {
    const seances = await Affectation.findAll({
        where: { id_salle: idSalle, statut: STATUTS_SEANCE_ACTIFS, ...dates },
        attributes: ["id_affectation", "date_seance"],
        include: [{ model: Creneau, as: "creneau", required: true }],
        order: [["date_seance", "ASC"], [{ model: Creneau, as: "creneau" }, "heure_debut", "ASC"]],
    });
    await appliquerRamadan(seances);
    return seances.map(({ date_seance, creneau }) => ({
        date_seance,
        heure_debut: creneau.heure_debut,
        heure_fin: creneau.heure_fin,
    }));
};
