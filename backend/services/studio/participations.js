import { ReponseAnonyme, ReponseDirect, SessionQuiz, TentativeQuiz } from "../../models/index.js";
import { ErreurMetier } from "../planning/enseignements.js";

/**
 * Participations des étudiants à un quiz (QJE-19, lot 1a) : ce qui interdit de supprimer un quiz ou
 * l'une de ses diffusions, car la base efface les réponses avec elles. Les aperçus de l'enseignant
 * (essai) ne comptent pas. Un étudiant qui a rejoint un direct sans répondre ne bloque rien.
 */

/** Un compte par table qui garde une réponse d'étudiant : en ajouter une ici suffit à la protéger. */
const COMPTES = [
    (where) => TentativeQuiz.count({ where }),
    (where) => ReponseDirect.count({ where }),
    (where) => ReponseAnonyme.count({ where }),
];

/**
 * Nombre de participations d'une diffusion, ou de toutes celles d'un quiz.
 * @param {{ id_session?: number, id_questionnaire?: number }} cible
 */
export const compterParticipations = async ({ id_session, id_questionnaire }) => {
    const sessions = await SessionQuiz.findAll({
        where: { essai: false, ...(id_session === undefined ? { id_questionnaire } : { id_session }) },
        attributes: ["id_session"],
        raw: true,
    });
    if (!sessions.length) return 0;
    const where = { id_session: sessions.map((s) => s.id_session) };
    const nombres = await Promise.all(COMPTES.map((compter) => compter(where)));
    return nombres.reduce((total, n) => total + n, 0);
};

/** Refuse (409) la suppression d'une diffusion ou d'un quiz qui a des participations. */
export const refuserSiParticipations = async (cible) => {
    if (!(await compterParticipations(cible))) return;
    if (cible.id_session !== undefined) throw new ErreurMetier("Des étudiants ont passé ce quiz : fermez la passation plutôt", 409);
    throw new ErreurMetier("Des étudiants ont déjà passé ce quiz : archivez-le plutôt, pour garder leurs résultats", 409, "QUIZ_DEJA_PASSE");
};
