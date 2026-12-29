/**
 * Corrigé d'un quiz fait seul : quand il s'ouvre, et ce que l'étudiant lit de sa copie rendue.
 * Le corrigé « à la fin » s'ouvre à la fermeture du quiz ; avant, seule la note totale est envoyée.
 * Un quiz rouvert redevient ouvert, donc son corrigé se referme.
 */
import { bonneReponse } from "../../../shared/quiz/studio/correction.js";
import { GRACE_MS, questionsDeLaSession } from "./copies.js";
import { reponseMontree } from "./reperes.js";

/** Le prof a fermé le quiz, ou sa date de fermeture est atteinte : on ne commence plus. */
export const quizFerme = (session, maintenant = new Date()) => session.statut === "fermee" || (Boolean(session.fermeture) && new Date(session.fermeture) <= maintenant);

/**
 * Plus aucune réponse ne peut arriver : quiz fermé par le prof, ou date passée depuis la marge
 * laissée au dernier enregistrement. L'aperçu du prof ne finit jamais de cette façon.
 */
export const passationFinie = (session, maintenant = new Date()) => {
    if (session.essai) return false;
    return session.statut === "fermee" || (Boolean(session.fermeture) && maintenant.getTime() > new Date(session.fermeture).getTime() + GRACE_MS);
};

/** Ce que l'étudiant lit d'une copie rendue : « corrige », « note » (la note totale) ou « rien ». */
export const lectureDeLaCopie = (session, maintenant = new Date()) => {
    const mode = session.reglages.correction;
    // L'aperçu est le quiz du prof lui-même : il relit toujours son corrigé
    if (session.essai || mode === "immediate") return "corrige";
    if (mode === "jamais") return "rien";
    return mode === "fin" && passationFinie(session, maintenant) ? "corrige" : "note";
};

/** Correction d'une question à montrer : points, statut, bonne réponse (avec les repères de la copie), explication. */
export const retourQuestion = (copie, question, correction) => ({ ...correction, bonne_reponse: reponseMontree(copie, question, bonneReponse(question)), explication: question.explication ?? null });

const reussite = (session, tentative) => (tentative.complet ? tentative.pourcentage >= session.reglages.seuil_reussite : null);

const noteTotale = (session, tentative) => ({
    points: tentative.points,
    max: tentative.max,
    pourcentage: tentative.pourcentage,
    complet: tentative.complet,
    reussi: reussite(session, tentative),
});

/** Résultat d'une copie rendue. Sans corrigé ouvert, aucune question n'y figure. */
export const resultatDeLaCopie = (session, tentative, maintenant = new Date()) => {
    const mode = session.essai && session.reglages.correction !== "immediate" ? "fin" : session.reglages.correction;
    const lecture = lectureDeLaCopie(session, maintenant);
    if (lecture === "rien") return { mode };
    const note = { mode, ...noteTotale(session, tentative) };
    // `corrige_le` vide : le corrigé s'ouvrira quand le prof fermera le quiz
    if (lecture === "note") return mode === "fin" ? { ...note, corrige_ouvert: false, corrige_le: session.fermeture ?? null } : note;
    const questions = questionsDeLaSession(session);
    return {
        ...note,
        corrige_ouvert: true,
        reponses_visibles: true,
        detail: tentative.ordre.questions
            .filter((id) => questions.has(id))
            .map((id) => {
                const correction = tentative.corrections?.[id] ?? null;
                return { id_question: id, ...retourQuestion(tentative, questions.get(id), correction), commentaire: correction?.commentaire ?? null };
            }),
    };
};

/** Une ligne des quiz passés : la note si le réglage la montre, et « corrigé ouvert » s'il vient de s'ouvrir. */
export const ligneDHistorique = (session, tentative, maintenant = new Date()) => {
    if (tentative.statut !== "rendue" || session.reglages.correction === "jamais") return {};
    return {
        pourcentage: tentative.pourcentage,
        complet: tentative.complet,
        reussi: reussite(session, tentative),
        corrige_ouvert: session.reglages.correction === "fin" && lectureDeLaCopie(session, maintenant) === "corrige",
    };
};
