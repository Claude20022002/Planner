/**
 * Conflits d'une séance sur un jeu de données (EDT-09) : salle, enseignant et groupe déjà pris.
 * Mêmes codes, mêmes références et même ordre que `validerAffectation` (affectationRules.js) :
 * séances du jour d'abord (salle, enseignants, groupe), puis réservations et examens.
 * Le texte n'est pas ici : il vient du catalogue d'EDT-03, à partir du code et des références.
 */
import { seChevauchent } from "./jeu.js";

export const CODES_CONFLIT = ["conflit_salle", "conflit_enseignant", "conflit_groupe"];

/**
 * @param {object} index jeu indexé (`indexerJeu`)
 * @param {object} seance la séance posée : date_seance, id_creneau, id_salle, id_groupe,
 *   id_user_enseignant, id_enseignement, id_affectation si elle existe déjà (elle ne se gêne pas)
 * @returns {object[]} violations `{ code, bloquant, … références }`, une par ressource et par séance en cause
 */
export const conflitsDeLaSeance = (index, seance) => {
    const creneau = index.horaire(seance.id_creneau, seance.date_seance);
    if (!creneau) return [];
    const violations = [];
    const enseignants = index.enseignantsDe(seance);
    const groupesOccupes = new Set(index.groupesDe(seance).flatMap((id) => index.groupesLies(id)));
    const soi = seance.id_affectation == null ? null : Number(seance.id_affectation);

    for (const autre of index.seancesDuJour(seance.date_seance)) {
        if (autre.id_affectation === soi || !seChevauchent(creneau, autre)) continue;
        const reference = { id_affectation: autre.id_affectation };
        if (seance.id_salle && autre.id_salle === seance.id_salle) {
            violations.push({ code: "conflit_salle", bloquant: true, ...reference, type_conflit: "salle" });
        }
        for (const idUser of index.enseignantsDe(autre).filter((id) => enseignants.includes(id))) {
            violations.push({ code: "conflit_enseignant", bloquant: true, ...reference, type_conflit: "enseignant", id_user: idUser });
        }
        if (index.groupesDe(autre).some((id) => groupesOccupes.has(id))) {
            violations.push({ code: "conflit_groupe", bloquant: true, ...reference, type_conflit: "groupe" });
        }
    }

    for (const o of index.occupationsDuJour(seance.date_seance)) {
        if (!seChevauchent(creneau, o)) continue;
        const reference = { source: o.source, id_occupation: o.id };
        if (seance.id_salle && o.salles.includes(seance.id_salle)) violations.push({ code: "conflit_salle", bloquant: true, ...reference });
        for (const idUser of o.personnes.filter((id) => enseignants.includes(id))) {
            violations.push({ code: "conflit_enseignant", bloquant: true, ...reference, id_user: idUser });
        }
        if (o.groupes.some((id) => groupesOccupes.has(id))) violations.push({ code: "conflit_groupe", bloquant: true, ...reference });
    }
    return violations;
};
