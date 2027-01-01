/**
 * Fermeture d'un quiz fait seul : heure de fin d'une copie, fermer, rouvrir, changer la date.
 * Les verrous se prennent toujours dans le même ordre, le quiz puis la copie : partagé pour
 * enregistrer une réponse (les étudiants ne s'attendent pas), exclusif pour fermer ou changer la date.
 */
import { enTransaction } from "../../models/acces.js";
import { SessionQuiz, TentativeQuiz } from "../../models/index.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { rendreCopiesExpirees, rendreToutesLesCopies } from "./copies.js";
import { quizFerme } from "./corrige.js";
import { estDirect } from "./resultatsDirect.js";
import { sessionDe, vueSession } from "./sessions.js";

const CHAMPS = ["statut", "fermeture"];
// Date et heure avec leur fuseau : une heure sans fuseau se lirait dans celui du serveur
const INSTANT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d{1,3})?)?(Z|[+-]\d{2}:\d{2})$/;

const refuser = (message, statut = 400, code) => {
    throw new ErreurMetier(message, statut, code);
};

/** Fin d'une copie : la plus proche entre « début + durée du quiz » et la date de fermeture, ou aucune. */
export const echeanceDe = (session, debut) => {
    const fins = [
        session.reglages.duree_min ? new Date(debut).getTime() + session.reglages.duree_min * 60000 : null,
        session.fermeture ? new Date(session.fermeture).getTime() : null,
    ].filter((fin) => fin !== null);
    return fins.length ? new Date(Math.min(...fins)) : null;
};

/** Relit le quiz puis la copie sous leurs verrous, et lance `action(session, tentative, transaction)`. */
export const avecCopieVerrouillee = (idSession, idTentative, action) => enTransaction(async (transaction) => {
    const session = await SessionQuiz.findByPk(idSession, { transaction, lock: transaction.LOCK.SHARE });
    const tentative = session && (await TentativeQuiz.findByPk(idTentative, { transaction, lock: transaction.LOCK.UPDATE }));
    if (!tentative) refuser("Tentative introuvable", 404);
    return action(session, tentative, transaction);
});

const lireFermeture = (brut) => {
    if (brut === undefined || brut === null) return brut;
    const date = typeof brut === "string" && INSTANT.test(brut) ? new Date(brut) : null;
    if (!date || Number.isNaN(date.getTime())) refuser("Fermeture : date invalide");
    return date;
};

/** Demande du prof : `statut`, `fermeture`, et rien d'autre. `fermeture` à null veut dire « sans date ». */
export const lireDemande = (brut) => {
    const corps = brut ?? {};
    if (typeof corps !== "object" || Array.isArray(corps)) refuser("Demande illisible");
    if (Object.keys(corps).some((cle) => !CHAMPS.includes(cle))) refuser("La demande contient un champ inconnu");
    if (corps.statut !== undefined && !["ouverte", "fermee"].includes(corps.statut)) refuser("Statut : ouverte ou fermee");
    return { statut: corps.statut, fermeture: lireFermeture(corps.fermeture) };
};

/** Champs à écrire. Rouvrir un quiz dont la date est passée demande une nouvelle date, ou « sans date ». */
export const changementsDe = (session, { statut, fermeture }, maintenant = new Date()) => {
    if (fermeture && fermeture <= maintenant) refuser("La fermeture doit être dans le futur");
    if (fermeture && session.ouverture && fermeture <= new Date(session.ouverture)) refuser("La fermeture doit suivre l'ouverture");
    const datePassee = Boolean(session.fermeture) && new Date(session.fermeture) <= maintenant;
    if (statut === "ouverte" && fermeture === undefined && datePassee && !estDirect(session)) {
        refuser("La date de fin est passée : choisissez une nouvelle date, ou rouvrez sans date", 409, "FERMETURE_PASSEE");
    }
    return { ...(statut === undefined ? {} : { statut }), ...(fermeture === undefined ? {} : { fermeture }) };
};

/** Recalcule la fin des copies en cours. Celle que le prof saisit pour un élève n'a pas d'heure de fin. */
const recalculerLesFins = async (session, transaction) => {
    const enCours = await TentativeQuiz.findAll({ where: { id_session: session.id_session, statut: "en_cours", origine: "eleve" }, transaction });
    for (const copie of enCours) await copie.update({ echeance: echeanceDe(session, copie.debut) }, { transaction });
};

/** Fermer rend toutes les copies en cours ; changer la date rend celles qui étaient finies et recalcule la fin des autres. */
export const modifierSession = async (user, id, brut) => {
    const demande = lireDemande(brut);
    const { id_session } = await sessionDe(user, id);
    return enTransaction(async (transaction) => {
        const session = await SessionQuiz.findByPk(id_session, { transaction, lock: transaction.LOCK.UPDATE });
        if (!session) refuser("Passation introuvable", 404);
        const maintenant = new Date();
        const maj = changementsDe(session, demande, maintenant);
        const changeLaDate = maj.fermeture !== undefined;
        if (changeLaDate) await rendreCopiesExpirees(session, maintenant, { transaction });
        await session.update(maj, { transaction });
        if (session.statut === "fermee") await rendreToutesLesCopies(session, maintenant, { transaction });
        else if (changeLaDate) await recalculerLesFins(session, transaction);
        return vueSession(session);
    });
};

/** Le quiz se commence-t-il maintenant ? À appeler une fois son verrou pris. */
export const exigerOuvert = (session, maintenant = new Date()) => {
    if (quizFerme(session, maintenant)) refuser("Ce quiz est fermé", 409, "QUIZ_FERME");
    if (session.ouverture && new Date(session.ouverture) > maintenant) refuser("Ce quiz n'est pas encore ouvert", 409, "QUIZ_PAS_OUVERT");
};
