/**
 * Conservation des questionnaires non notés (QJE-14c, § 4.7 ; QJE-14, réponses 7 et 12) : la passation
 * et toutes ses réponses disparaissent 12 mois après la fermeture réelle, même si l'école a fermé les
 * questionnaires entre-temps. Un quiz noté n'est jamais visé. Le questionnaire reste dans la banque.
 */
import { Op } from "sequelize";
import { SessionQuiz, TentativeQuiz } from "../../models/index.js";
import { jourEcole } from "../stages/conservation.js";
import { jourEffacement } from "./passationQuestionnaire.js";

// Premier tri en base, large exprès ; le jour exact se décide dans le fuseau de l'école
const ONZE_MOIS_MS = 334 * 24 * 3600 * 1000;

/** @returns {Promise<number>} passations supprimées ; réponses et participations suivent par cascade */
export const purgerQuestionnaires = async (maintenant = new Date()) => {
    const anciennes = await SessionQuiz.findAll({
        where: { nature: "questionnaire", fermeture: { [Op.lt]: new Date(maintenant.getTime() - ONZE_MOIS_MS) } },
        attributes: ["id_session", "fermeture"],
        raw: true,
    });
    const jour = jourEcole(maintenant);
    const echues = anciennes.filter((s) => jour >= jourEffacement(s.fermeture)).map((s) => s.id_session);
    return echues.length ? SessionQuiz.destroy({ where: { id_session: echues, nature: "questionnaire" } }) : 0;
};

/** Compte anonymisé : ses réponses nominatives partent aussitôt (question 6). Ses quiz notés restent. */
export const effacerReponsesNominativesDe = async (idUser, { transaction } = {}) => {
    const copies = await TentativeQuiz.findAll({
        where: { id_user: idUser },
        attributes: ["id_tentative"],
        include: [{ model: SessionQuiz, as: "session", attributes: [], where: { nature: "questionnaire" }, required: true }],
        raw: true,
        transaction,
    });
    if (!copies.length) return 0;
    return TentativeQuiz.destroy({ where: { id_tentative: copies.map((c) => c.id_tentative) }, transaction });
};
