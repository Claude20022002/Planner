/**
 * Répondre à un questionnaire non noté (QJE-14c, § 4.2). Une seule réponse par étudiant, envoyée en
 * une fois. Le serveur rejoue les règles sur la copie figée : le client n'est jamais cru.
 * Anonyme : deux lignes séparées dans une même transaction, l'une dit « a répondu », l'autre garde la
 * réponse sans étudiant ni heure. L'envoi ne touche jamais la ligne de la passation, dont la date de
 * mise à jour trahirait l'heure.
 */
import crypto from "crypto";
import { Op, UniqueConstraintError } from "sequelize";
import { enTransaction } from "../../models/acces.js";
import { Cours, MediaQuiz, ParticipationAnonyme, ReponseAnonyme, SessionQuiz, TentativeQuiz, Users } from "../../models/index.js";
import { lireReponses, vueQuestionnaire } from "../../../shared/quiz/studio/reponsesQuestionnaire.js";
import { aRole } from "../habilitations/roles.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { groupesDuRepondant } from "./classeQuestionnaire.js";
import { lireFiltreARemplir } from "./entreesQuestionnaire.js";
import { enRegle, estQuestionnaire, exigerQuestionnairesOuverts, questionnairesActifs } from "./natureQuestionnaire.js";
import { estModifiable, estOuvert } from "./passationQuestionnaire.js";

const FERME = () => new ErreurMetier("Ce questionnaire est fermé", 409, "QUESTIONNAIRE_FERME");
const DEJA = () => new ErreurMetier("Votre réponse est déjà enregistrée", 409, "DEJA_REPONDU");

const exigerEtudiant = (user) => {
    if (!aRole(user, "etudiant")) throw new ErreurMetier("Seuls les étudiants de la classe répondent à un questionnaire", 403);
};

/** Le questionnaire, si l'étudiant est de la classe visée cette année. */
const questionnaireOuvertA = async (user, idSession, options = {}) => {
    await exigerQuestionnairesOuverts();
    exigerEtudiant(user);
    const session = await SessionQuiz.findByPk(Number(idSession) || 0, options);
    if (!session || !estQuestionnaire(session) || session.essai) throw new ErreurMetier("Questionnaire introuvable", 404);
    if (!session.id_groupe || !(await groupesDuRepondant(user)).includes(session.id_groupe)) throw new ErreurMetier("Ce questionnaire est réservé à une autre classe", 403, "QUIZ_AUTRE_CLASSE");
    return session;
};

const copieDe = (user, session, options = {}) => TentativeQuiz.findOne({ where: { id_session: session.id_session, id_user: user.id_user }, ...options });

const aRepondu = async (user, session) => Boolean(session.anonyme ? await ParticipationAnonyme.findOne({ where: { id_session: session.id_session, id_user: user.id_user } }) : await copieDe(user, session));

const enTete = (session) => ({
    id_session: session.id_session,
    titre: session.titre,
    anonyme: session.anonyme === true,
    modifiable: estModifiable(session),
    close_le: session.close_le,
    nb_questions: (session.questions ?? []).length,
    auteur: session.auteur ? `${session.auteur.prenom} ${session.auteur.nom}` : null,
    cours: session.cours ? { id_cours: session.cours.id_cours, nom_cours: session.cours.nom_cours } : null,
});

const AVEC_AUTEUR = [
    { model: Users, as: "auteur", attributes: ["id_user", "nom", "prenom"] },
    { model: Cours, as: "cours", attributes: ["id_cours", "nom_cours"] },
];

/** « À remplir » : questionnaires ouverts des classes de l'étudiant, avec ceux déjà remplis. */
export const listerARemplir = async (user, filtres) => {
    exigerEtudiant(user);
    const { id_cours } = lireFiltreARemplir(filtres);
    if (!(await questionnairesActifs())) return { actif: false, questionnaires: [] };
    const groupes = await groupesDuRepondant(user);
    if (!groupes.length) return { actif: true, questionnaires: [] };
    const sessions = await SessionQuiz.findAll({
        where: { nature: "questionnaire", essai: false, statut: "ouverte", fermeture: { [Op.gt]: new Date() }, id_groupe: groupes, ...(id_cours ? { id_cours } : {}) },
        include: AVEC_AUTEUR,
        order: [["fermeture", "ASC"], ["id_session", "ASC"]],
        limit: 100,
    });
    const deLEtudiant = { where: { id_user: user.id_user, id_session: sessions.map((s) => s.id_session) }, attributes: ["id_session"], raw: true };
    const faits = sessions.length ? (await Promise.all([ParticipationAnonyme.findAll(deLEtudiant), TentativeQuiz.findAll(deLEtudiant)])).flat() : [];
    const repondus = new Set(faits.map((l) => l.id_session));
    return { actif: true, questionnaires: sessions.map((s) => ({ ...enTete(s), a_repondu: repondus.has(s.id_session) })) };
};

const mediasDe = async (session) => {
    const ids = [...new Set(session.questions.map((q) => q.id_media).filter(Boolean))];
    if (!ids.length) return {};
    const medias = await MediaQuiz.findAll({ where: { id_media: ids }, attributes: ["id_media", "type", "type_mime", "description", "duree"] });
    return Object.fromEntries(medias.map((m) => [m.id_media, { type: m.type, type_mime: m.type_mime, description: m.description, duree: m.duree }]));
};

/** Le questionnaire à l'écran : ses questions seulement si l'étudiant peut envoyer ou modifier. */
export const lireQuestionnaire = async (user, idSession) => {
    const session = await questionnaireOuvertA(user, idSession, { include: AVEC_AUTEUR });
    const repondu = await aRepondu(user, session);
    const ouvert = estOuvert(session);
    const etat = repondu ? (ouvert && estModifiable(session) ? "modifiable" : "repondu") : ouvert ? "a_remplir" : "ferme";
    if (etat === "repondu" || etat === "ferme") return { ...enTete(session), etat };
    return {
        ...enTete(session),
        etat,
        sections: session.sections ?? [],
        questions: session.questions.map(vueQuestionnaire),
        medias: await mediasDe(session),
        reponses: etat === "modifiable" ? (await copieDe(user, session))?.reponses ?? {} : {},
    };
};

const reponsesValides = (session, brutes) => {
    const { reponses, manquants } = enRegle(() => lireReponses({ sections: session.sections, questions: session.questions, reponses: brutes }));
    if (manquants.length) {
        const erreur = new ErreurMetier(manquants.length === 1 ? "Il manque la réponse à une question obligatoire" : `Il manque la réponse à ${manquants.length} questions obligatoires`, 400, "OBLIGATOIRE_MANQUANT");
        erreur.questions = manquants;
        throw erreur;
    }
    return reponses;
};

/** Relit la passation sous verrou : une fermeture arrivée entre-temps l'emporte. */
const verrouiller = async (session, transaction, mode) => {
    const relue = await SessionQuiz.findByPk(session.id_session, { transaction, lock: transaction.LOCK[mode] });
    if (!relue || !estOuvert(relue)) throw FERME();
};

const enregistrerAnonyme = (user, session, reponses) =>
    enTransaction(async (transaction) => {
        await verrouiller(session, transaction, "SHARE");
        await ParticipationAnonyme.create({ id_session: session.id_session, id_user: user.id_user }, { transaction });
        await ReponseAnonyme.create({ id_reponse: crypto.randomUUID(), id_session: session.id_session, reponses }, { transaction });
    });

const enregistrerNominatif = (user, session, reponses) =>
    enTransaction(async (transaction) => {
        // La table n'a pas de clé unique (session, étudiant) : le verrou exclusif fait passer les envois l'un après l'autre
        await verrouiller(session, transaction, "UPDATE");
        if (await copieDe(user, session, { transaction })) throw DEJA();
        const maintenant = new Date();
        await TentativeQuiz.create(
            {
                id_session: session.id_session, id_user: user.id_user, numero: 1, statut: "rendue", debut: maintenant, rendue_le: maintenant,
                ordre: { questions: session.questions.map((q) => q.id_question), options: {} }, reponses, marquees: [], verrouillees: [],
            },
            { transaction }
        );
    });

export const repondre = async (user, idSession, brutes) => {
    const session = await questionnaireOuvertA(user, idSession);
    // Avant de lire l'envoi : celui qui renvoie après une coupure apprend que sa réponse est arrivée
    if (await aRepondu(user, session)) throw DEJA();
    if (!estOuvert(session)) throw FERME();
    const reponses = reponsesValides(session, brutes);
    try {
        await (session.anonyme ? enregistrerAnonyme : enregistrerNominatif)(user, session, reponses);
    } catch (erreur) {
        if (erreur instanceof UniqueConstraintError) throw DEJA();
        throw erreur;
    }
    return { envoye: true, modifiable: estModifiable(session), close_le: session.close_le };
};

/** Remplace sa réponse nominative, si l'auteur l'a permis et tant que c'est ouvert. Sans historique. */
export const modifierReponse = async (user, idSession, brutes) => {
    const session = await questionnaireOuvertA(user, idSession);
    if (!estModifiable(session)) throw new ErreurMetier("Une réponse envoyée à ce questionnaire ne se modifie pas", 409, "MODIFICATION_INTERDITE");
    if (!estOuvert(session)) throw FERME();
    const reponses = reponsesValides(session, brutes);
    await enTransaction(async (transaction) => {
        await verrouiller(session, transaction, "SHARE");
        const copie = await copieDe(user, session, { transaction, lock: transaction.LOCK.UPDATE });
        if (!copie) throw new ErreurMetier("Vous n'avez pas encore répondu à ce questionnaire", 404);
        await copie.update({ reponses, rendue_le: new Date() }, { transaction });
    });
    return { envoye: true, modifiable: true, close_le: session.close_le };
};

/** Image ou son d'une question : un anonyme n'a pas de tentative, l'accès suit donc la classe (E9). */
export const mediaDuQuestionnaire = async (user, idSession, idMedia) => {
    const session = await questionnaireOuvertA(user, idSession);
    const id = Number(idMedia);
    const media = session.questions.some((q) => q.id_media === id) ? await MediaQuiz.findByPk(id) : null;
    if (!media) throw new ErreurMetier("Média introuvable", 404);
    return media;
};
