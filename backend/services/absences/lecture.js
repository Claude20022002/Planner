import { ErreurMetier } from "../planning/enseignements.js";
import { justificatifsActifs } from "./actif.js";
import { absencesDe } from "./etatAbsence.js";

/**
 * Rôle : l'étudiant lit ses absences, que le dépôt de justificatifs soit ouvert ou non (MOB-31).
 * La règle de l'absence reste dans etatAbsence.js. Dépôt éteint, la réponse ne porte que la séance et
 * l'état « justifiee » : ni échéance, ni motif, ni numéro de justificatif.
 */

const PARAMETRES = new Set(["du", "au"]);

const seanceSeule = ({ id_affectation, date, heure_debut, heure_fin, cours, type_seance, etat }) => ({
    id_affectation,
    date,
    heure_debut,
    heure_fin,
    cours,
    type_seance,
    etat: etat === "justifiee" ? etat : null,
});

/** Rend { depot_ouvert, data } pour le compte connecté ; `periode` : { du, au }, et rien d'autre. */
export const lireMesAbsences = async (user, periode = {}) => {
    if (user.role !== "etudiant") throw new ErreurMetier("Réservé aux étudiants", 403, "ETUDIANTS_SEULEMENT");
    if (Object.keys(periode).some((nom) => !PARAMETRES.has(nom))) throw new ErreurMetier("Paramètre inconnu", 400, "PARAMETRE_INCONNU");
    const absences = await absencesDe(user.id_user, periode);
    const depotOuvert = justificatifsActifs();
    return { depot_ouvert: depotOuvert, data: depotOuvert ? absences : absences.map(seanceSeule) };
};
