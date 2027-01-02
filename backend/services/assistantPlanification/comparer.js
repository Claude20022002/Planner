/**
 * Options de report comparées (IAG-02, étape 4, questions 2, 3 et 4 de l'avenant). Module pur : sur le
 * jeu de la semaine de chaque date (en mémoire, lu par le cache), il essaie chaque créneau de la journée
 * comme l'étape 2 (salle actuelle, puis les autres), écarte toute position où une règle bloque — donc
 * toute position qui dérangerait une autre séance —, calcule les critères par l'évaluateur unique et
 * classe les options. Au plus 5 à la date demandée ; sans rien ce jour-là, la meilleure de chacune des
 * 4 dates les plus proches de la fenêtre. Rien n'est écrit.
 */
import { contexteDePose, indexerJeu, minutes } from "../../../shared/planning/verdict/index.js";
import { NOMBRE_DATES_PROCHES } from "../planning/reports.js";
import { creneauxDeLaPeriode } from "./periode.js";
import { compter, essayer, poseDe } from "./propositions.js";

export const MAX_OPTIONS = 5;
const ecartJours = (a, b) => Math.abs(Date.parse(`${a}T12:00:00Z`) - Date.parse(`${b}T12:00:00Z`)) / 86_400_000;

/** Critères d'une position, tous calculés par le serveur (q. 3) ; la marge vient de `contexteDePose`. */
const criteresDe = (index, jeu, seance, position, dateDemandee) => {
    const pose = poseDe(jeu, seance, position.voulu);
    const { capacite, effectif } = contexteDePose(index, pose);
    const ecart = Math.abs(minutes(pose.heure_debut) - minutes(seance.heure_debut));
    return {
        ecart_jours: ecartJours(pose.date_seance, dateDemandee),
        meme_heure: ecart === 0,
        meme_salle: position.memeSalle,
        ecart_minutes: ecart,
        places_libres: capacite ? capacite.limite - effectif : null,
        voeu_contrarie: position.violations.some((v) => v.code === "voeu_eviter"),
    };
};

// Classement de la q. 3, sans le vœu : écart de jours, même heure, même salle, écart d'heure, puis la date
const sansVoeu = (a, b) => a.criteres.ecart_jours - b.criteres.ecart_jours || b.criteres.meme_heure - a.criteres.meme_heure
    || b.criteres.meme_salle - a.criteres.meme_salle || a.criteres.ecart_minutes - b.criteres.ecart_minutes
    || a.place.date.localeCompare(b.place.date) || a.place.id_creneau - b.place.id_creneau;
// D'abord les options qui tiennent les vœux des enseignants
const classer = (a, b) => a.criteres.voeu_contrarie - b.criteres.voeu_contrarie || sansVoeu(a, b);

/** Le code de la raison de la recommandée, rendu en texte par le navigateur (q. 14). */
const raisonDe = (meilleure, toutes) => {
    const c = meilleure.criteres;
    if ([...toutes].sort(sansVoeu)[0] !== meilleure) return "voeu_tenu";
    if (c.ecart_jours > 0) return "jour_le_plus_proche";
    if (c.meme_heure && c.meme_salle) return "meme_jour_meme_heure_meme_salle";
    if (c.meme_heure) return "meme_jour_meme_heure";
    return c.meme_salle ? "meme_jour_meme_salle" : "meme_jour_heure_proche";
};

/** Positions d'une date : chaque créneau de la journée, sauf la place actuelle, et les codes écartés. */
const positionsDuJour = (jeu, seance, { date, dateDemandee, regime }) => {
    const index = indexerJeu(jeu);
    const options = [];
    const ecartees = [];
    for (const c of creneauxDeLaPeriode(jeu, date, undefined, regime)) {
        if (date === seance.date_seance && c.id_creneau === seance.id_creneau) continue;
        const { position, codes } = essayer(index, jeu, seance, { date_seance: date, id_creneau: c.id_creneau });
        if (!position) {
            ecartees.push(codes);
            continue;
        }
        const place = { date, id_creneau: c.id_creneau, id_salle: position.voulu.id_salle ?? seance.id_salle ?? null };
        options.push({ place, voulu: position.voulu, verdict: position.verdict, violations: position.violations,
            criteres: criteresDe(index, jeu, seance, position, dateDemandee) });
    }
    return { options, ecartees };
};

/** Les options rendues : classées, numérotées, la première recommandée avec sa raison. */
const rendre = (options) => {
    const classees = [...options].sort(classer).slice(0, MAX_OPTIONS);
    return classees.map((o, i) => ({
        rang: i + 1, recommandee: i === 0, ...(i === 0 && { raison: raisonDe(o, classees) }),
        place: o.place, voulu: o.voulu, criteres: o.criteres, verdict: o.verdict,
        violations: o.violations.map(({ code, bloquant }) => ({ code, bloquant })),
    }));
};

/**
 * Les options à la date demandée.
 * @param {{ jeu: object, seance: object, date: string, regime: string }} entree jeu de la semaine de la date
 * @returns {{ options: object[], ecartees: { code: string, nombre: number }[] }}
 */
export const optionsDuJour = ({ jeu, seance, date, regime }) => {
    const { options, ecartees } = positionsDuJour(jeu, seance, { date, dateDemandee: date, regime });
    return { options: rendre(options), ecartees: compter(ecartees) };
};

/**
 * Sans place à la date demandée : la meilleure option de chacune des dates les plus proches qui en ont.
 * @param {{ jeuDe: (date: string) => object, seance: object, date: string, fenetre: string[], regime: string }} entree
 *   `jeuDe` rend le jeu, déjà lu, de la semaine d'une date de la fenêtre
 * @returns {object[]} au plus 4 options, classées comme à la date demandée
 */
export const datesProches = ({ jeuDe, seance, date, fenetre, regime }) => {
    const parProximite = [...fenetre].sort((a, b) => ecartJours(a, date) - ecartJours(b, date) || a.localeCompare(b));
    const meilleures = [];
    for (const jour of parProximite) {
        if (meilleures.length === NOMBRE_DATES_PROCHES) break;
        const { options } = positionsDuJour(jeuDe(jour), seance, { date: jour, dateDemandee: date, regime });
        if (options.length) meilleures.push([...options].sort(classer)[0]);
    }
    return rendre(meilleures);
};
