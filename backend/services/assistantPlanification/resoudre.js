/**
 * Résolution d'un report (IAG-02, étape 4, questions 1, 2 et 16 de l'avenant). Module pur : à partir de
 * l'intention `reporter_seance`, de la séance choisie (sa garde, sa demande de report en cours) et de
 * l'année de l'école, il dit s'il faut répondre par une garde ou une question, ou chercher des options.
 * Une demande de l'enseignant en attente donne un report (« Proposer à l'enseignant ») ; sans demande,
 * les options sont des déplacements du lot (q. 1, réponse A du chef). La fenêtre des dates proches est
 * celle du report qui existe (`reports.js`), importée et jamais recopiée.
 */
import { JOURS_AVANT, JOURS_PROCHES, dateISO } from "../planning/reports.js";
import { lireDate } from "./periode.js";

export const EN_ATTENTE = "en_attente";
// Une demande déjà proposée à l'enseignant, ou mise à « plus tard », n'attend pas le planificateur (q. 16)
const GARDE_DU_STATUT = { a_confirmer: "report_attend_enseignant", a_reprogrammer: "report_plus_tard" };

const decaler = (iso, jours) => {
    const d = new Date(`${iso}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() + jours);
    return d.toISOString().slice(0, 10);
};

/**
 * Les dates de la fenêtre autour de la date demandée, sans elle : à venir et dans l'année, dans l'ordre.
 * @param {string} date AAAA-MM-JJ
 * @param {{ aujourdhui: string, annee?: { debut: string, fin: string } }} bornes
 */
export const fenetreDe = (date, { aujourdhui, annee }) => {
    const dates = [];
    for (let n = -JOURS_AVANT; n <= JOURS_PROCHES; n += 1) {
        const d = decaler(date, n);
        if (n !== 0 && d > aujourdhui && (!annee || (d >= annee.debut && d <= annee.fin))) dates.push(d);
    }
    return dates;
};

/**
 * @param {{ seance: string, date?: string }} intention `reporter_seance`, déjà lue par le schéma fermé
 * @param {{ garde: string|null, demande: { id: number, statut: string, nouvelle_date: string }|null }} choisie
 * @param {{ aujourdhui: string, annee?: { debut: string, fin: string } }} bornes
 * @returns {{ garde: string } | { question: string } | { mode: "report"|"deplacement", date: string, fenetre: string[], demande: object|null }}
 */
export const resoudreReport = (intention, choisie, { aujourdhui, annee }) => {
    const statut = choisie.demande?.statut;
    if (GARDE_DU_STATUT[statut]) return { garde: GARDE_DU_STATUT[statut] };
    // La garde « report en cours » vaut pour une séance que l'on dérange, pas pour celle que l'on reporte
    if (choisie.garde && choisie.garde !== "report_en_cours") return { garde: choisie.garde };
    const demande = statut === EN_ATTENTE ? choisie.demande : null;
    const lue = lireDate(intention.date ?? (demande ? dateISO(demande.nouvelle_date) : undefined), { annee });
    if (lue.question) return { question: lue.question };
    if (lue.date <= aujourdhui) return { question: "date_passee" };
    return { mode: demande ? "report" : "deplacement", date: lue.date, fenetre: fenetreDe(lue.date, { aujourdhui, annee }), demande };
};
