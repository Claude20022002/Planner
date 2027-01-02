/**
 * Propositions de séance de l'assistant (IAG-02, étape 2, questions 3, 4 et 12 de l'avenant). Module
 * pur : à partir d'une intention résolue, de la séance et du jeu complet de la semaine de destination,
 * il rend au plus trois propositions au format des cartes du lot du studio (`lots.js`, `lotStudio.js`),
 * chacune jugée par l'évaluateur unique (`evaluerPose`), et les raisons des positions écartées.
 * Rien n'est écrit : la carte entre dans le lot du navigateur, puis « Appliquer » passe par
 * `POST /api/studio-planification/lots`, qui revalide tout. Aucune proposition forcée, aucun
 * réajustement : une position qui dérange une autre séance est écartée.
 */
import { evaluerPose, indexerJeu, minutes } from "../../../shared/planning/verdict/index.js";
import { creneauxDeLaPeriode, horaireDe } from "./periode.js";

export const MAX_PROPOSITIONS = 3;
export const CHAMPS_CARTE = ["date_seance", "id_creneau", "id_salle", "id_user_enseignant"];
// Refus qui tiennent à la salle : seuls eux justifient d'essayer une autre salle au même créneau
const CODES_SALLE = new Set([
    "capacite", "conflit_salle", "equipements", "salle_indisponible", "type_salle", "trajet_campus", "salle_requise", "salle_distanciel",
]);

const avantDe = (s) => ({
    date_seance: s.date_seance, id_creneau: s.id_creneau, id_salle: s.id_salle ?? null, id_user_enseignant: s.id_user_enseignant, maj: s.maj,
});
const typeDe = (apres) => {
    if (apres.date_seance !== undefined || apres.id_creneau !== undefined) return "deplacer";
    return apres.id_salle !== undefined ? "changer_salle" : "changer_enseignant";
};

/** La carte de l'assistant : l'enveloppe du lot, `apres` réduit aux champs qui changent. */
export const carteDe = (seance, voulu, { verdict, violations, pour, rang }) => {
    const avant = avantDe(seance);
    const apres = Object.fromEntries(CHAMPS_CARTE.filter((c) => voulu[c] !== undefined && voulu[c] !== avant[c]).map((c) => [c, voulu[c]]));
    return {
        objet: "seance", type: typeDe(apres), origine: "assistant", forcer: false,
        seance: { id: seance.id_affectation, avant }, apres, verdict,
        violations: violations.map(({ code, bloquant }) => ({ code, bloquant })), pour, rang,
    };
};

/** Salles essayées : l'actuelle d'abord, puis le même campus, puis la capacité croissante. */
const sallesOrdonnees = (jeu, idActuelle) => {
    const actuelle = jeu.salles.find((s) => s.id_salle === idActuelle);
    return jeu.salles
        .filter((s) => s.id_salle !== idActuelle && s.disponible !== false)
        .sort((a, b) => (b.id_campus === actuelle?.id_campus) - (a.id_campus === actuelle?.id_campus) || a.capacite - b.capacite || a.id_salle - b.id_salle);
};

export const poseDe = (jeu, seance, voulu) => {
    const pose = { ...seance, ...voulu };
    const creneau = jeu.creneaux.find((c) => c.id_creneau === pose.id_creneau);
    const h = creneau ? horaireDe(jeu, creneau, pose.date_seance) : seance;
    return { ...pose, heure_debut: h.heure_debut, heure_fin: h.heure_fin };
};

const juger = (index, jeu, seance, voulu) => {
    const { verdict, violations } = evaluerPose(index, poseDe(jeu, seance, voulu));
    return { verdict, violations, bloquants: [...new Set(violations.filter((v) => v.bloquant).map((v) => v.code))] };
};

/** Compte les raisons des positions écartées, un code par position. */
export const compter = (ecartees) => {
    const parCode = new Map();
    for (const codes of ecartees) for (const code of codes) parCode.set(code, (parCode.get(code) ?? 0) + 1);
    return [...parCode].map(([code, nombre]) => ({ code, nombre })).sort((a, b) => b.nombre - a.nombre || a.code.localeCompare(b.code));
};

/**
 * Essaie un placement (date, créneau) : la salle actuelle, puis, si seule la salle bloque, les autres.
 * @returns {{ position?: object, codes?: string[] }}
 */
export const essayer = (index, jeu, seance, voulu) => {
    const ici = juger(index, jeu, seance, voulu);
    if (!ici.bloquants.length) return { position: { voulu, ...ici, memeSalle: true } };
    if (seance.id_salle == null || ici.bloquants.some((c) => !CODES_SALLE.has(c))) return { codes: ici.bloquants };
    for (const salle of sallesOrdonnees(jeu, seance.id_salle)) {
        const ailleurs = juger(index, jeu, seance, { ...voulu, id_salle: salle.id_salle });
        if (!ailleurs.bloquants.length) return { position: { voulu: { ...voulu, id_salle: salle.id_salle }, ...ailleurs, memeSalle: false } };
    }
    return { codes: ici.bloquants };
};

const rendre = (seance, positions, ecartees, pour) => ({
    propositions: positions.slice(0, MAX_PROPOSITIONS).map((p, i) => carteDe(seance, p.voulu, { ...p, pour, rang: i + 1 })),
    ecartees: ecartees.length ? [{ pour, raisons: compter(ecartees) }] : [],
});

/** `deplacer_seance` : chaque créneau de la date et de la période, classé par salle puis écart d'heure. */
export const proposerDeplacement = ({ jeu, seance, date, periode, regime, pour }) => {
    const index = indexerJeu(jeu);
    const origine = minutes(seance.heure_debut);
    const positions = [];
    const ecartees = [];
    for (const c of creneauxDeLaPeriode(jeu, date, periode, regime)) {
        if (date === seance.date_seance && c.id_creneau === seance.id_creneau) continue;
        const essai = essayer(index, jeu, seance, { date_seance: date, id_creneau: c.id_creneau });
        if (essai.position) positions.push({ ...essai.position, ecart: Math.abs(minutes(horaireDe(jeu, c, date).heure_debut) - origine) });
        else ecartees.push(essai.codes);
    }
    positions.sort((a, b) => b.memeSalle - a.memeSalle || a.ecart - b.ecart);
    return rendre(seance, positions, ecartees, pour);
};

/** `changer_salle` : même date, même créneau, autres salles dans l'ordre de l'assistant de créneaux. */
export const proposerSalle = ({ jeu, seance, pour }) => {
    const index = indexerJeu(jeu);
    const positions = [];
    const ecartees = [];
    for (const salle of sallesOrdonnees(jeu, seance.id_salle)) {
        if (positions.length === MAX_PROPOSITIONS) break;
        const essai = juger(index, jeu, seance, { id_salle: salle.id_salle });
        if (essai.bloquants.length) ecartees.push(essai.bloquants);
        else positions.push({ voulu: { id_salle: salle.id_salle }, ...essai });
    }
    return rendre(seance, positions, ecartees, pour);
};

/** `changer_enseignant` : un seul enseignant, nommé ; une proposition ou ses raisons. */
export const proposerEnseignant = ({ jeu, seance, idUser, pour }) => {
    const refus = (code) => ({ propositions: [], ecartees: [{ pour, raisons: [{ code, nombre: 1 }] }] });
    if (idUser === seance.id_user_enseignant) return refus("deja_enseignant");
    if (!(jeu.enseignants ?? []).some((e) => e.id_user === idUser)) return refus("introuvable");
    const essai = juger(indexerJeu(jeu), jeu, seance, { id_user_enseignant: idUser });
    return essai.bloquants.length
        ? rendre(seance, [], [essai.bloquants], pour)
        : rendre(seance, [{ voulu: { id_user_enseignant: idUser }, ...essai }], [], pour);
};
