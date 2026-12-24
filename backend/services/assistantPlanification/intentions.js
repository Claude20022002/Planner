/**
 * Intentions de l'assistant de planification (IAG-02, étape 1) : la liste fermée de ce que le modèle
 * peut rendre, et le schéma qui lit sa réponse. Le modèle est un interprète : il ne rend que des
 * intentions de cette liste, avec des jetons (ENS-1, GRP-1, FIL-1) à la place des noms, et une séance
 * par le repère d'une séance choisie dans le studio (SEA-1, étape 2, question 1). Tout champ
 * inconnu est ignoré, une intention inconnue ou mal formée devient une question de clarification.
 * Aucun motif (`raison`) n'est jamais accepté : il se saisit dans Planner, jamais par le modèle.
 */

const JETON = /^(ENS|GRP|FIL|SEA)-\d{1,4}$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const JOURS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];
const PERIODES = ["matin", "apres_midi", "journee"];
export const TEXTE_QUESTION_MAX = 300;

// Une date qui existe : « 2035-02-30 » deviendrait le 2 mars sans ce contrôle aller-retour
const estDate = (v) => typeof v === "string" && DATE.test(v) && new Date(`${v}T12:00:00Z`).toISOString().slice(0, 10) === v;
const jeton = (prefixe) => (v) => typeof v === "string" && JETON.test(v) && v.startsWith(`${prefixe}-`);
const entier = (min, max) => (v) => Number.isInteger(v) && v >= min && v <= max;
const parmi = (liste) => (v) => liste.includes(v);
const listeDe = (test, max = 7) => (v) => Array.isArray(v) && v.length > 0 && v.length <= max && v.every(test);
const texte = (max) => (v) => typeof v === "string" && v.trim().length > 0 && v.length <= max;
const idSeance = jeton("SEA");

/** Champs de chaque intention : [validateur, obligatoire]. */
const CHAMPS_DE_DISPONIBILITE = {
    enseignant: [jeton("ENS"), true],
    jours: [listeDe(parmi(JOURS)), false],
    periode: [parmi(PERIODES), false],
    du: [estDate, false],
    au: [estDate, false],
};
const CHAMPS_EFFECTIF = { groupe: [jeton("GRP"), true], effectif: [entier(0, 2000), true] };

export const INTENTIONS = {
    indisponibilite_enseignant: CHAMPS_DE_DISPONIBILITE,
    effectif_groupe: CHAMPS_EFFECTIF,
    deplacer_seance: { seance: [idSeance, true], date: [estDate, false], periode: [parmi(PERIODES), false] },
    changer_salle: { seance: [idSeance, true] },
    changer_enseignant: { seance: [idSeance, true], enseignant: [jeton("ENS"), false] },
    reporter_seance: { seance: [idSeance, true], date: [estDate, false] },
    expliquer: { seance: [idSeance, false], date: [estDate, false], periode: [parmi(PERIODES), false] },
    disponibilites_utiles: { filiere: [jeton("FIL"), false], groupe: [jeton("GRP"), false], du: [estDate, false], au: [estDate, false] },
    signaler: {
        filiere: [jeton("FIL"), false],
        groupe: [jeton("GRP"), false],
        type: [parmi(["trous", "surcharges", "a_placer", "retards", "demandes"]), false],
    },
    question: { texte: [texte(TEXTE_QUESTION_MAX), true] },
};
// « et si » porte l'une des deux intentions qui changent une donnée, sans carte appliquable
const ET_SI = { indisponibilite_enseignant: CHAMPS_DE_DISPONIBILITE, effectif_groupe: CHAMPS_EFFECTIF };
export const MAX_INTENTIONS = 5;

/** Valide les champs d'une intention ; rend l'intention réduite à ses champs connus, ou null. */
const lireChamps = (schema, brut) => {
    const resultat = {};
    for (const [champ, [valide, obligatoire]] of Object.entries(schema)) {
        const valeur = brut?.[champ];
        if (valeur === undefined || valeur === null) {
            if (obligatoire) return null;
            continue;
        }
        if (!valide(valeur)) return null;
        resultat[champ] = valeur;
    }
    if (resultat.du && resultat.au && resultat.du > resultat.au) return null;
    return resultat;
};

const lireUne = (brut) => {
    if (!brut || typeof brut !== "object") return null;
    if (brut.type === "et_si") {
        const sous = brut.intention;
        if (!sous || !ET_SI[sous.type]) return null;
        const champs = lireChamps(ET_SI[sous.type], sous);
        return champs && { type: "et_si", intention: { type: sous.type, ...champs } };
    }
    const schema = INTENTIONS[brut.type];
    if (!schema) return null;
    const champs = lireChamps(schema, brut);
    return champs && { type: brut.type, ...champs };
};

/**
 * Lit la réponse du modèle ({ intentions: [...] }).
 * @param {object} donnees le JSON rendu par le modèle
 * @param {Set<string>} jetonsConnus jetons présents dans le texte envoyé : un autre jeton est inventé
 * @returns {{ intentions: object[], rejetees: number }} une réponse vide ou toute rejetée donne une question
 */
export const lireIntentions = (donnees, jetonsConnus = new Set()) => {
    const brutes = Array.isArray(donnees?.intentions) ? donnees.intentions.slice(0, MAX_INTENTIONS) : [];
    const jetonsDe = (i) => [i.enseignant, i.groupe, i.filiere, i.seance, i.intention?.enseignant, i.intention?.groupe].filter(Boolean);
    const lues = brutes.map(lireUne).filter((i) => i && jetonsDe(i).every((j) => jetonsConnus.has(j)));
    const rejetees = brutes.length - lues.length + Math.max(0, (donnees?.intentions?.length ?? 0) - MAX_INTENTIONS);
    if (!lues.length) return { intentions: [{ type: "question", texte: null }], rejetees };
    return { intentions: lues, rejetees };
};
