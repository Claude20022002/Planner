import { minutes, seChevauchent } from "./affectationRules.js";
import { groupesLies } from "./groupes.js";
import { minutesTrajet } from "./referentiel.js";

/**
 * Conflits d'une journée (EDT-02) : balaie les occupations d'un jour, sous la forme commune
 * d'occupations.js (séances, réservations, épreuves), et relève :
 * - deux occupations en même temps pour un enseignant (co-enseignants compris) ;
 * - deux occupations en même temps pour un groupe, ses groupes parents ou ses sous-groupes ;
 * - deux occupations en même temps dans une salle ;
 * - deux séances qui se suivent sur deux campus sans le temps de trajet (même règle que
 *   affectationRules.js : enseignant ou groupe en commun).
 * `conflitsDuJour` est pure : les groupes liés et les durées de trajet lui sont donnés par
 * `preparerContexte`. `conflitsCrees` ne garde que les conflits qu'une période a fait naître.
 */

const cleOccupation = (o) => `${o.source}:${o.id}`;

/** Groupes qu'une occupation prend, ancêtres et descendants compris. */
const groupesPris = (occupation, lies) => {
    const pris = new Set();
    for (const id of occupation.groupes) for (const lie of lies.get(id)?.length ? lies.get(id) : [id]) pris.add(lie);
    return pris;
};

const campusDe = (o) => o.salles[0]?.id_campus ?? null;

/**
 * @param {object[]} occupations occupations d'un même jour
 * @param {{ lies: Map<number, number[]>, trajet: (campusA: number, campusB: number) => number }} contexte
 * @returns {{ regle: string, cle: string, occupations: object[], id_user?: number, id_salle?: number, ecart?: number, necessaire?: number }[]}
 */
export const conflitsDuJour = (occupations, { lies = new Map(), trajet = () => 0 } = {}) => {
    const conflits = [];
    const pris = new Map(occupations.map((o) => [o, groupesPris(o, lies)]));
    const signaler = (regle, sujet, a, b, extra = {}) => {
        const paire = [a, b].sort((x, y) => cleOccupation(x).localeCompare(cleOccupation(y)));
        conflits.push({ regle, cle: `${regle}|${sujet}|${paire.map(cleOccupation).join("|")}`, occupations: paire, ...extra });
    };

    for (let i = 0; i < occupations.length; i += 1) {
        for (let j = i + 1; j < occupations.length; j += 1) {
            const a = occupations[i];
            const b = occupations[j];
            const personnes = a.personnes.filter((id) => b.personnes.includes(id));
            const groupeCommun = b.groupes.some((id) => pris.get(a).has(id));
            if (seChevauchent(a, b)) {
                for (const id of personnes) signaler("enseignant", id, a, b, { id_user: id });
                if (groupeCommun) signaler("groupe", "-", a, b);
                for (const s of a.salles.filter((x) => b.salles.some((y) => y.id_salle === x.id_salle))) signaler("salle", s.id_salle, a, b, { id_salle: s.id_salle });
                continue;
            }
            // Trajet : entre deux séances seulement, comme la règle d'une séance
            if (a.source !== "seance" || b.source !== "seance" || (!personnes.length && !groupeCommun)) continue;
            const [campusA, campusB] = [campusDe(a), campusDe(b)];
            if (!campusA || !campusB || campusA === campusB) continue;
            const [avant, apres] = minutes(a.heure_fin) <= minutes(b.heure_debut) ? [a, b] : [b, a];
            const ecart = minutes(apres.heure_debut) - minutes(avant.heure_fin);
            const necessaire = trajet(campusA, campusB);
            if (ecart < necessaire) signaler("trajet", "-", a, b, { ecart, necessaire });
        }
    }
    return conflits;
};

/** Conflits de `apres` absents de `avant` (même règle, même sujet, mêmes occupations). */
export const conflitsCrees = (avant, apres) => {
    const existants = new Set(avant.map((c) => c.cle));
    return apres.filter((c) => !existants.has(c.cle));
};

/**
 * Groupes liés et durées de trajet pour toutes les occupations données (une lecture par
 * groupe et par paire de campus, quel que soit le nombre de jours).
 */
export const preparerContexte = async (occupations, transaction) => {
    const idsGroupes = [...new Set(occupations.flatMap((o) => o.groupes))];
    const lies = new Map(await Promise.all(idsGroupes.map(async (id) => [id, await groupesLies(id, transaction)])));
    const campus = [...new Set(occupations.map(campusDe).filter(Boolean))].sort((a, b) => a - b);
    const durees = new Map();
    for (const a of campus) for (const b of campus.filter((x) => x > a)) durees.set(`${a}|${b}`, await minutesTrajet(a, b));
    const trajet = (a, b) => (a === b ? 0 : durees.get(a < b ? `${a}|${b}` : `${b}|${a}`) ?? 0);
    return { lies, trajet };
};
