// Rôle : dire, avant de générer, quels vacataires n'ont pas assez de dates pour donner toutes leurs heures.
import { Op } from "sequelize";
import { Creneau } from "../../models/index.js";
import { construireCreneaux } from "../generation/timefold/probleme.js";
import { analyserVacataire } from "../generation/timefold/vacataires.js";
import { premiereDatePossible } from "../generation/timefold/volume.js";

/** Séances de la semaine type d'un enseignement, comme la génération les compte (probleme.js). */
const seancesDe = (enseignement, regime) => {
    const c = enseignement.composante;
    const parSemaine = Math.max(1, Math.min(6, c.seances_par_semaine || 1));
    const seance = { regime, longueur: Math.max(1, Math.min(2, c.creneaux_par_seance || 2)), heures: Number(enseignement.heures_prevues), parSemaine, semaineDebut: c.semaine_debut, semaineFin: c.semaine_fin };
    return Array(parSemaine).fill(seance);
};

/** Services que la génération place : principal accepté, puis co-enseignants acceptés. */
const assure = (enseignement, idUser) => {
    const acceptes = enseignement.services.filter((s) => s.statut_service === "accepte");
    return acceptes.some((s) => s.role === "principal") && acceptes.some((s) => s.id_user === idUser && ["principal", "co_enseignant"].includes(s.role));
};

/**
 * Vacataires dont les créneaux ne durent pas assez longtemps dans la période.
 * @param {object} donnees
 * @param {number[]} donnees.vacataires ceux qui ont déclaré des disponibilités
 * @param {object[]} donnees.enseignements avec composante, cours et services
 * @param {Map<number, string>} donnees.regimes régime de chaque filière
 * @param {Set<number>} donnees.poses enseignements déjà posés à la main, que la génération laisse
 * @returns {Promise<Set<number>>} leurs identifiants
 */
export const vacatairesTropCourts = async ({ vacataires, enseignements, declarations, regimes, poses, periode }) => {
    const aPlacer = enseignements.filter((e) => !poses.has(e.id_enseignement));
    if (!vacataires.length || !aPlacer.length) return new Set();
    const base = await Creneau.findAll({ where: { regime: [...new Set(regimes.values())], variante: "normale", rang: { [Op.ne]: null } }, order: [["jour_semaine", "ASC"], ["rang", "ASC"]] });
    const creneaux = construireCreneaux(base);
    const debut = premiereDatePossible(periode);
    return new Set(vacataires.filter((id) => {
        const seances = aPlacer.filter((e) => assure(e, id)).flatMap((e) => seancesDe(e, regimes.get(e.composante.cours.id_filiere)));
        return seances.length && analyserVacataire({ seances, creneaux, declarations: declarations.filter((d) => d.id_user_enseignant === id), periode, debut }).manque;
    }));
};
