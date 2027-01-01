/**
 * Repères d'affichage d'une copie (quiz fait seul) : les éléments à associer ou à remettre en ordre
 * portent un repère tiré pour cette copie, jamais l'identifiant de la question. Le serveur traduit la
 * réponse reçue ; la base garde les identifiants, que lisent la correction et les écrans du prof.
 * Une copie sans `ordre.reperes` (commencée avant, ou saisie par le prof) se lit sans repère.
 */
import { formeValideSeul } from "../../../shared/quiz/studio/formeReponse.js";
import { montrerQuestion, montrerReponse, traduireReponse } from "../../../shared/quiz/studio/tirageDirect.js";
import { melanger, tirerOrdre, vueEtudiant } from "../../../shared/quiz/studio/vueEtudiant.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { questionsDeLaSession } from "./copies.js";

const REPONSE_MAX_OCTETS = 12000;

/** Ordre des questions et des choix d'une copie neuve, gardé avec elle. */
export const tirerCopie = ({ questions, reglages }) => {
    const ids = questions.map((q) => q.id_question);
    return {
        reperes: true,
        questions: reglages.melanger_questions ? melanger(ids) : ids,
        options: Object.fromEntries(questions.map((q) => [q.id_question, tirerOrdre(q, { melangerOptions: reglages.melanger_options })])),
    };
};

const ordreDe = (copie, question) => copie.ordre.options?.[question.id_question];
/** La question avec le tirage de cette copie, pour les fonctions partagées avec le direct. */
const tiree = (copie, question) => (copie.ordre.reperes === true ? { ...question, tirage: ordreDe(copie, question) } : question);

/** La question telle que cette copie l'affiche. */
export const questionDeLaCopie = (copie, question) => (copie.ordre.reperes === true ? montrerQuestion(tiree(copie, question)) : vueEtudiant(question, ordreDe(copie, question)));

/** Réponse gardée, ou bonne réponse → la même, avec les repères de cette copie. */
export const reponseMontree = (copie, question, reponse) => montrerReponse(tiree(copie, question), reponse);

/** Toutes les réponses de la copie, prêtes à afficher. */
export const reponsesMontrees = (session, copie) => {
    const questions = questionsDeLaSession(session);
    return Object.fromEntries(Object.entries(copie.reponses ?? {}).filter(([id]) => questions.has(Number(id))).map(([id, reponse]) => [id, reponseMontree(copie, questions.get(Number(id)), reponse)]));
};

/** Réponse reçue → réponse à garder ; null efface. Une réponse qui n'utilise pas ce qui a été montré : 400. */
export const lireReponse = (copie, question, reponse) => {
    if (reponse === null) return null;
    if (JSON.stringify(reponse).length > REPONSE_MAX_OCTETS) throw new ErreurMetier("Réponse trop longue", 413);
    if (!formeValideSeul(questionDeLaCopie(copie, question), reponse)) throw new ErreurMetier("Réponse illisible pour ce type de question", 400, "REPONSE_ILLISIBLE");
    return traduireReponse(tiree(copie, question), reponse);
};

/** Envoi d'une réponse : `reponse`, `marquee`, `valider`, et rien d'autre. */
export const lireEnvoi = (brut) => {
    const corps = brut ?? {};
    const refuser = (message) => {
        throw new ErreurMetier(message, 400);
    };
    if (typeof corps !== "object" || Array.isArray(corps)) refuser("Demande illisible");
    if (Object.keys(corps).some((cle) => !["reponse", "marquee", "valider"].includes(cle))) refuser("La demande contient un champ inconnu");
    for (const cle of ["marquee", "valider"]) if (corps[cle] !== undefined && typeof corps[cle] !== "boolean") refuser(`${cle} : vrai ou faux`);
    return { reponse: corps.reponse, marquee: corps.marquee, valider: corps.valider === true };
};
