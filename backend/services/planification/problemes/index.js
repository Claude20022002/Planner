/**
 * « À signaler » du studio de planification (EDT-09 P2, plan § 4.1) : le serveur calcule, sans
 * modèle d'IA, les problèmes de la semaine ouverte (séances) et des périodes qui la touchent
 * (volumes et données), dans la portée d'ADM-01 du lecteur. Rien n'est écrit, rien n'est envoyé.
 */
import { indexerJeu } from "../../../../shared/planning/verdict/index.js";
import { aujourdhui } from "../../planning/affectationRules.js";
import { TOLERANCE_RETARD_HEURES } from "../../planning/suivi.js";
import { jeuCompletDeLaSemaine } from "../../planning/studio/jeuComplet.js";
import { datesDeLaSemaine } from "../../planning/studio/semaine.js";
import { demandesEnAttente, disponibilitesManquantes, enseignementsSansEnseignant } from "./donnees.js";
import { libellesDesProblemes } from "./libelles.js";
import { lireDonneesDesPeriodes, lireGroupesVisibles, lirePeriodes } from "./lectures.js";
import { problemesDesSeances } from "./seances.js";
import { rangerEnSections } from "./sections.js";
import { bilansDesVolumes, problemesDeVolume } from "./volumes.js";

/**
 * Partie pure : tous les problèmes, avant la portée et le rangement.
 * @param {object} index le jeu complet indexé (`indexerJeu`)
 * @param {object} lu ce que rend `lireDonneesDesPeriodes`, plus `periodes`, `dates` et `aujourdhui`
 */
export const tousLesProblemes = (index, lu) => {
    const bilans = bilansDesVolumes({
        enseignements: lu.enseignements, seances: lu.seances, periodes: lu.periodes, aujourdhui: lu.aujourdhui, tolerance: TOLERANCE_RETARD_HEURES,
    });
    return [
        ...problemesDesSeances(index, { aujourdhui: lu.aujourdhui }),
        ...problemesDeVolume({
            enseignements: lu.enseignements, bilans, aReprogrammer: lu.aReprogrammer, index, dates: lu.dates, aujourdhui: lu.aujourdhui,
        }),
        ...enseignementsSansEnseignant(lu.enseignements),
        ...disponibilitesManquantes(lu.enseignements, lu.vacataires, lu.declarants),
        ...demandesEnAttente(lu.demandes),
    ];
};

/** Séances connues du calcul, par identifiant : celles de la semaine, des périodes et des demandes. */
const seancesConnues = (jeu, lu) => {
    const connues = new Map();
    for (const s of [...lu.demandes, ...lu.aReprogrammer, ...lu.seances, ...(jeu.seances ?? [])]) {
        connues.set(s.id_affectation, { id_groupe: s.id_groupe, date_seance: String(s.date_seance).slice(0, 10) });
    }
    return connues;
};

/**
 * @param {object} lecteur `req.lecteurStudio` (rôles du compte et leurs portées)
 * @param {string} semaine une date de la semaine voulue (AAAA-MM-JJ)
 */
export const problemesDuStudio = async (lecteur, semaine) => {
    const jourCourant = aujourdhui();
    const dates = datesDeLaSemaine(semaine);
    const [jeu, periodes, groupeVisible] = await Promise.all([
        jeuCompletDeLaSemaine(semaine), lirePeriodes(dates), lireGroupesVisibles(lecteur),
    ]);
    const lu = { ...(await lireDonneesDesPeriodes(periodes)), periodes, dates, aujourdhui: jourCourant };
    const connues = seancesConnues(jeu, lu);
    const rangement = rangerEnSections(tousLesProblemes(indexerJeu(jeu), lu), {
        seanceDe: (id) => connues.get(id),
        groupeVisible,
    });
    return {
        semaine: dates[0],
        periodes: periodes.map(({ id_periode, code, date_debut, date_fin }) => ({ id_periode, code, date_debut, date_fin })),
        calcule_le: new Date().toISOString(),
        bloquants: rangement.bloquants,
        total: rangement.total,
        sections: rangement.sections,
        libelles: await libellesDesProblemes(rangement.sections),
    };
};
