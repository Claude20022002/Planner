/**
 * Conflits d'une séance (EDT-09) : salle, enseignant et groupe déjà pris, par une autre séance du
 * jour puis par une réservation ou un examen. Ordre : séances d'abord (salle, enseignants, groupe),
 * puis occupations. Le texte n'est pas ici : il vient du code, des références et des `faits`
 * (la séance ou l'occupation en cause, les groupes touchés).
 */
import { seChevauchent } from "./jeu.js";

export const CODES_CONFLIT = ["conflit_salle", "conflit_enseignant", "conflit_groupe"];

const enseignantsPropres = (s) => s.enseignants;
const groupesPropres = (s) => s.groupes;

/**
 * Conflits sur des listes déjà lues (le serveur les lit en base, le navigateur dans le jeu).
 * @param {object} c creneau (heures du jour), idSalle, enseignants [id], groupesOccupes (Set),
 *   seances [{ id_affectation, heure_debut, heure_fin, id_salle, … }], occupations
 *   [{ source, id, heure_debut, heure_fin, salles: [id], personnes: [id], groupes: [id] }], soi (id de la séance posée)
 * @param {object} [lire] enseignantsDe et groupesDe d'une séance (par défaut ses champs `enseignants` et `groupes`)
 */
export const conflitsSur = (
    { creneau, idSalle, enseignants, groupesOccupes, seances, occupations, soi = null },
    { enseignantsDe = enseignantsPropres, groupesDe = groupesPropres } = {},
) => {
    const violations = [];
    for (const autre of seances) {
        if ((soi != null && autre.id_affectation === soi) || !seChevauchent(creneau, autre)) continue;
        const reference = { id_affectation: autre.id_affectation };
        if (idSalle && autre.id_salle === idSalle) {
            violations.push({ code: "conflit_salle", bloquant: true, ...reference, type_conflit: "salle", faits: { seance: autre } });
        }
        for (const idUser of enseignantsDe(autre).filter((id) => enseignants.includes(id))) {
            violations.push({
                code: "conflit_enseignant",
                bloquant: true,
                ...reference,
                type_conflit: "enseignant",
                id_user: idUser,
                faits: { seance: autre },
            });
        }
        const groupes = groupesDe(autre).filter((id) => groupesOccupes.has(id));
        if (groupes.length)
            violations.push({ code: "conflit_groupe", bloquant: true, ...reference, type_conflit: "groupe", faits: { seance: autre, groupes } });
    }
    for (const o of occupations) {
        if (!seChevauchent(creneau, o)) continue;
        const reference = { source: o.source, id_occupation: o.id };
        if (idSalle && o.salles.includes(idSalle)) violations.push({ code: "conflit_salle", bloquant: true, ...reference, faits: { occupation: o } });
        for (const idUser of o.personnes.filter((id) => enseignants.includes(id))) {
            violations.push({ code: "conflit_enseignant", bloquant: true, ...reference, id_user: idUser, faits: { occupation: o } });
        }
        const groupes = o.groupes.filter((id) => groupesOccupes.has(id));
        if (groupes.length) violations.push({ code: "conflit_groupe", bloquant: true, ...reference, faits: { occupation: o, groupes } });
    }
    return violations;
};

/**
 * Conflits d'une séance posée sur un jeu indexé (`indexerJeu`) : le cas du survol, un index pour
 * des milliers d'appels.
 * @param {object} seance date_seance, id_creneau, id_salle, id_groupe, id_user_enseignant,
 *   id_enseignement, id_affectation si elle existe déjà (elle ne se gêne pas)
 * @returns {object[]} violations `{ code, bloquant, … références, faits }`, une par ressource et par séance en cause
 */
export const conflitsDeLaSeance = (index, seance) => {
    const creneau = index.horaire(seance.id_creneau, seance.date_seance);
    if (!creneau) return [];
    return conflitsSur(
        {
            creneau,
            idSalle: seance.id_salle,
            enseignants: index.enseignantsDe(seance),
            groupesOccupes: new Set(index.groupesDe(seance).flatMap((id) => index.groupesLies(id))),
            seances: index.seancesDuJour(seance.date_seance),
            occupations: index.occupationsDuJour(seance.date_seance),
            soi: seance.id_affectation == null ? null : Number(seance.id_affectation),
        },
        index,
    );
};

/** Verdict d'une pose : « possible » sans violation, « possible_mais » si rien ne bloque, sinon « impossible ». */
export const verdictDe = (violations) => {
    if (violations.some((v) => v.bloquant)) return "impossible";
    return violations.length ? "possible_mais" : "possible";
};

/**
 * Évalue une pose sur un jeu déjà indexé (le cas du survol : un index, des milliers d'appels).
 * @returns {{ verdict: string, violations: object[] }}
 */
export const evaluer = (index, seance) => {
    const violations = conflitsDeLaSeance(index, seance);
    return { verdict: verdictDe(violations), violations };
};
