/**
 * Sections, sauts et chemin d'un questionnaire (QJE-14a). Fonctions pures : aucun accès à la base.
 * Un saut ne vise qu'une section plus loin. 14c s'en sert à l'envoi ; 14a ne écrit pas de réponse.
 */

export class RegleQuestionnaire extends Error {
    constructor(code, message) {
        super(message);
        this.name = "RegleQuestionnaire";
        this.code = code;
    }
}

const refuser = (code, message) => {
    throw new RegleQuestionnaire(code, message);
};

const SUITES = ["suivante", "section", "envoi"];
const TYPES_A_SAUT = ["choix_unique", "liste_deroulante"];

const parOrdre = (liste, cle) => [...liste].sort((a, b) => a.ordre - b.ordre || a[cle] - b[cle]);

/** Suite d'une section : suivante, envoi, ou une section du même questionnaire plus loin. */
export const verifierSuite = (section, sections) => {
    const suite = section?.suite ?? "suivante";
    if (!SUITES.includes(suite)) throw new Error("Suite : suivante, section ou envoi");
    if (suite !== "section") return { suite, id_section_suite: null };
    const cible = sections.find((s) => s.id_section === Number(section.id_section_suite));
    if (!cible) throw new Error("Section de suite introuvable");
    if (cible.ordre <= section.ordre) refuser("SAUT_EN_ARRIERE", "La suite ne peut viser qu'une section plus loin");
    return { suite: "section", id_section_suite: cible.id_section };
};

/**
 * Sauts d'une question : rien, l'envoi, ou une section plus loin.
 * @returns {object} sauts normalisés (vide s'il n'y en a pas)
 */
export const verifierSauts = ({ nature, type, sauts, idSection, sections, options = [] }) => {
    if (sauts !== undefined && sauts !== null && (typeof sauts !== "object" || Array.isArray(sauts))) throw new Error("Sauts illisibles");
    const brut = sauts && typeof sauts === "object" ? sauts : {};
    const entrees = Object.entries(brut).filter(([, valeur]) => valeur != null && valeur !== false);
    if (!entrees.length) return {};
    if (nature !== "questionnaire") refuser("SAUT_INTERDIT", "Les sauts sont réservés aux questionnaires");
    if (!TYPES_A_SAUT.includes(type)) refuser("SAUT_INTERDIT", "Ce type de question ne porte pas de saut");
    const section = sections.find((s) => s.id_section === idSection);
    if (!section) throw new Error("La question doit appartenir à une section pour porter un saut");
    const ids = new Set(options);
    const propre = {};
    for (const [cle, valeur] of entrees) {
        if (!ids.has(cle)) throw new Error("Option inconnue dans les sauts");
        if (!valeur || typeof valeur !== "object") throw new Error("Saut illisible");
        if (valeur.vers === "envoi") {
            propre[cle] = { vers: "envoi" };
            continue;
        }
        if (valeur.vers !== "section") throw new Error("Saut : envoi ou une section");
        const cible = sections.find((s) => s.id_section === Number(valeur.id_section));
        if (!cible) throw new Error("Section de saut introuvable");
        if (cible.ordre <= section.ordre) refuser("SAUT_EN_ARRIERE", "Un saut ne vise qu'une section plus loin");
        propre[cle] = { vers: "section", id_section: cible.id_section };
    }
    return propre;
};

const sautDeLaReponse = (question, reponse) => {
    if (reponse === undefined || reponse === null || typeof reponse === "object") return null;
    const saut = question.sauts?.[String(reponse)];
    return saut && typeof saut === "object" ? saut : null;
};

const suiteDe = (section) => {
    if (!section || section.suite === "envoi") return { vers: "envoi" };
    if (section.suite === "section") return { vers: "section", id_section: section.id_section_suite };
    return { vers: "suivante" };
};

/**
 * Chemin d'une passation : identifiants des questions visitées, et ceux qui restent dehors.
 * Part de la première section, suit les questions, puis le saut de la réponse ou la suite.
 */
export const calculerChemin = ({ sections = [], questions = [], reponses = {} } = {}) => {
    const questionsTriees = parOrdre(questions, "id_question");
    const sectionsTriees = parOrdre(sections, "id_section");
    if (!sectionsTriees.length) return { chemin: questionsTriees.map((q) => q.id_question), dehors: [], sections: [] };
    const parId = new Map(sectionsTriees.map((s) => [s.id_section, s]));
    const chemin = [];
    const vues = new Set();
    let courante = sectionsTriees[0];
    while (courante && !vues.has(courante.id_section)) {
        vues.add(courante.id_section);
        const duGroupe = questionsTriees.filter((q) => q.id_section === courante.id_section);
        let sortie = null;
        for (const question of duGroupe) {
            chemin.push(question.id_question);
            const reponse = reponses[question.id_question] ?? reponses[String(question.id_question)];
            const saut = sautDeLaReponse(question, reponse);
            if (saut) {
                sortie = saut;
                break;
            }
        }
        if (!sortie) sortie = suiteDe(courante);
        if (!sortie || sortie.vers === "envoi") break;
        if (sortie.vers === "suivante") {
            const index = sectionsTriees.findIndex((s) => s.id_section === courante.id_section);
            courante = sectionsTriees[index + 1] ?? null;
            continue;
        }
        courante = parId.get(sortie.id_section) ?? null;
    }
    const dedans = new Set(chemin.map(String));
    return { chemin, dehors: questionsTriees.map((q) => q.id_question).filter((id) => !dedans.has(String(id))), sections: [...vues] };
};

/** Réponses dont la question est sur le chemin. Celles du dehors sont écartées. */
export const ecarterHorsChemin = (reponses, dehors) => {
    const hors = new Set((dehors ?? []).map(String));
    return Object.fromEntries(Object.entries(reponses ?? {}).filter(([id]) => !hors.has(String(id))));
};

/**
 * La question a-t-elle une réponse ? Un texte d'espaces n'en est pas une, et une grille n'est remplie
 * que si chacune de ses lignes a une réponse (QJE-14c, écart E4).
 */
const reponsePresente = (question, valeur) => {
    if (valeur === undefined || valeur === null) return false;
    if (typeof valeur === "string") return valeur.trim() !== "";
    if (Array.isArray(valeur)) return valeur.length > 0;
    if (question.type === "grille_choix") return (question.donnees?.lignes ?? []).every((ligne) => Boolean(valeur[ligne.id]));
    return true;
};

/** Questions obligatoires du chemin qui n'ont pas de réponse. Celles du dehors ne comptent pas. */
export const obligatoiresManquants = ({ questions = [], chemin = [], reponses = {} } = {}) => {
    const sur = new Set(chemin.map(String));
    return questions
        .filter((q) => q.obligatoire && sur.has(String(q.id_question)))
        .filter((q) => !reponsePresente(q, reponses[q.id_question] ?? reponses[String(q.id_question)]))
        .map((q) => q.id_question);
};
