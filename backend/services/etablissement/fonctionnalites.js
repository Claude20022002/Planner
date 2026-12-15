/** Interrupteurs des fonctionnalités propres à chaque école. */
import { ConfigurationEtablissement } from "../../models/index.js";
import { identite } from "./identite.js";
import { ErreurMetier } from "../planning/enseignements.js";

/**
 * Interrupteur ClassQuiz (plan multi-établissements, D-04, lot ME-0c).
 * Éteint, ClassQuiz est traité comme s'il n'était pas configuré : ni partie,
 * ni webhook, ni connexion par OpenID Connect, et /api/quiz/config répond « actif: false », ce
 * qui masque déjà « Lancer un quiz » dans le site.
 */

/** ClassQuiz est-il ouvert pour cette école ? */
export const classQuizActif = async () => (await identite()).classquiz_actif === true;

/** COU-05 : relit l'interrupteur dans la base de l'école, y compris après désactivation. */
export const lecturesSupportsActives = async () =>
    (await ConfigurationEtablissement.findByPk(1, { attributes: ["lectures_supports_actives"] }))?.lectures_supports_actives === true;

/** COU-04 : aucune mise en cache, et verrou partagé lors d'une écriture. */
export const questionsClasseActives = async (transaction) => (await ConfigurationEtablissement.findByPk(1, {
    attributes: ["questions_classe_actives"], transaction, lock: transaction?.LOCK.SHARE,
}))?.questions_classe_actives === true;

export const MESSAGE_CLASSQUIZ_FERME = "ClassQuiz n'est pas ouvert pour cet établissement";

/** Lève une erreur 503 si ClassQuiz est éteint pour cette école. */
export const exigerClassQuiz = async () => {
    if (!(await classQuizActif())) throw new ErreurMetier(MESSAGE_CLASSQUIZ_FERME, 503);
};

/** La Bibliothèque est-elle ouverte pour cette école ? (BIB-06, migration 0092) */
export const bibliothequeActive = async () =>
    (await ConfigurationEtablissement.findByPk(1, { attributes: ["bibliotheque_active"] }))?.bibliotheque_active === true;

export const MESSAGE_BIBLIOTHEQUE_FERMEE = "La bibliothèque n'est pas ouverte pour cet établissement";

/** Lève une erreur 503 si la Bibliothèque est éteinte pour cette école. */
export const exigerBibliotheque = async () => {
    if (!(await bibliothequeActive())) throw new ErreurMetier(MESSAGE_BIBLIOTHEQUE_FERMEE, 503);
};
