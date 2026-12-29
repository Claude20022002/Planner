/**
 * Passations d'un questionnaire non noté, côté auteur (QJE-14c, § 4.1) : ouvrir à une classe, repousser
 * la fin, fermer, rouvrir. `fermeture` porte l'instant réel de la fin (minuit après le dernier jour,
 * ou l'heure d'une fermeture à la main) : la purge à 12 mois ne lit qu'elle. Un questionnaire anonyme
 * fermé ne se rouvre pas : comparer la synthèse avant et après un envoi dirait la réponse d'un étudiant.
 */
import { enTransaction } from "../../models/acces.js";
import { QuestionQuiz, ReponseAnonyme, SectionQuestionnaire, SessionQuiz } from "../../models/index.js";
import { ajouterJours, dateEffacement, dateMaximale, refusDateDeFin } from "../../../shared/quiz/studio/datesQuestionnaire.js";
import { instantLocal } from "../calendrier/ics.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { mesClasses } from "../planning/mesClasses.js";
import { jourEcole } from "../stages/conservation.js";
import { lireChangement, lireFiltre, lireOuverture } from "./entreesQuestionnaire.js";
import { modifierSession } from "./fermeture.js";
import { estQuestionnaire, exigerQuestionnairesOuverts, questionnairesActifs, refuserPassageAnonyme, rejouerSautsEtSuites } from "./natureQuestionnaire.js";
import { prevenirLaClasse } from "./notificationsQuestionnaire.js";
import { questionnaireDe } from "./questionnaires.js";
import { lireReglages, lireTitre } from "./reglages.js";
import { creerAvecCode, copieQuestion, copieSection, listerSessions, ouvrirSession, sessionDe, vueSession } from "./sessions.js";

/** Un questionnaire reçoit-il encore des réponses ? */
export const estOuvert = (session, maintenant = new Date()) => session.statut === "ouverte" && Boolean(session.fermeture) && new Date(session.fermeture) > maintenant;

export const estModifiable = (session) => session.anonyme !== true && session.reglages?.modification === true;

/** Fin du dernier jour choisi, dans le fuseau de l'école : minuit du lendemain. */
const finDuJour = (jour) => instantLocal(ajouterJours(jour, 1), "00:00");

/** Jour où la passation et ses réponses disparaissent (§ 4.7). */
export const jourEffacement = (fermeture) => dateEffacement(jourEcole(new Date(new Date(fermeture).getTime() - 1)));

const champsPropres = (session) => ({
    ouverte: estOuvert(session),
    modifiable: estModifiable(session),
    efface_le: session.fermeture ? jourEffacement(session.fermeture) : null,
    close_le_max: session.ouverture ? dateMaximale(jourEcole(new Date(session.ouverture))) : null,
});

const vuePassation = (session) => ({ ...vueSession(session), ...champsPropres(session) });

const verifierDateDeFin = (closeLe, options) => {
    const refus = refusDateDeFin(closeLe, options);
    if (refus) throw new ErreurMetier(refus, 400, "DATE_DE_FIN");
    return closeLe;
};

/** La classe visée est l'une de celles de l'auteur ; le module se déduit quand il n'y en a qu'un. */
const lireClasse = async (user, idGroupe, idCours) => {
    if (!idGroupe) throw new ErreurMetier("Choisissez la classe qui répond", 400, "CLASSE_REQUISE");
    const siennes = (await mesClasses(user)).filter((c) => c.id_groupe === idGroupe);
    if (!siennes.length) throw new ErreurMetier("Ce groupe n'est pas l'une de vos classes", 403);
    if (!idCours) return { id_groupe: siennes[0].id_groupe, id_cours: siennes.length === 1 ? siennes[0].id_cours : null };
    const classe = siennes.find((c) => c.id_cours === idCours);
    if (!classe) throw new ErreurMetier("Vous n'enseignez pas ce module à cette classe", 403);
    return { id_groupe: classe.id_groupe, id_cours: classe.id_cours };
};

const ouvrirQuestionnaire = async (user, quiz, corps) => {
    await exigerQuestionnairesOuverts();
    const { titre, id_groupe, id_cours, close_le, modification, prevenir } = lireOuverture(corps);
    const cle = { where: { id_questionnaire: quiz.id_questionnaire } };
    const [questions, sections] = await Promise.all([
        QuestionQuiz.findAll({ ...cle, order: [["ordre", "ASC"], ["id_question", "ASC"]] }),
        SectionQuestionnaire.findAll({ ...cle, order: [["ordre", "ASC"], ["id_section", "ASC"]], raw: true }),
    ]);
    if (!questions.length) throw new ErreurMetier("Ajoutez au moins une question avant d'ouvrir le questionnaire", 400);
    rejouerSautsEtSuites(sections, questions);
    if (quiz.anonyme === true) refuserPassageAnonyme(questions);
    const maintenant = new Date();
    const dernierJour = verifierDateDeFin(close_le, { jour: jourEcole(maintenant) });
    const classe = await lireClasse(user, id_groupe, id_cours);
    const session = await creerAvecCode({
        id_questionnaire: quiz.id_questionnaire,
        id_user: user.id_user,
        nature: "questionnaire",
        anonyme: quiz.anonyme === true,
        sections: sections.map(copieSection),
        questions: questions.map(copieQuestion),
        titre: lireTitre(titre, { requis: false }) || quiz.titre,
        // Réglages d'un quiz noté sans effet ici ; `modification` est le seul propre au questionnaire
        reglages: { ...lireReglages({ correction: "jamais" }), modification: quiz.anonyme !== true && modification === true },
        ouverture: maintenant,
        close_le: dernierJour,
        fermeture: finDuJour(dernierJour),
        essai: false,
        ...classe,
    });
    const notification = prevenir === false ? null : await prevenirLaClasse(session, maintenant);
    return { ...vuePassation(session), reponses: 0, notification };
};

/** Ouvre une passation : questionnaire non noté ici, quiz noté ou aperçu par le chemin d'origine. */
export const ouvrirPassation = async (user, idQuestionnaire, corps = {}) => {
    const quiz = await questionnaireDe(user, idQuestionnaire);
    if (!estQuestionnaire(quiz) || corps?.essai === true) return ouvrirSession(user, idQuestionnaire, corps);
    return ouvrirQuestionnaire(user, quiz, corps);
};

/** Champs à écrire pour cette demande, ou {} si rien ne change. Lève le refus sinon. */
const changementsDe = (session, { statut, close_le }, maintenant) => {
    const ouvert = estOuvert(session, maintenant);
    if (statut === "fermee") return ouvert ? { statut: "fermee", fermeture: maintenant } : {};
    if (close_le === undefined && (statut === undefined || ouvert)) return {};
    if (!ouvert && session.anonyme === true) throw new ErreurMetier("Un questionnaire anonyme fermé ne se rouvre pas", 409, "REOUVERTURE_INTERDITE");
    const dernierJour = verifierDateDeFin(close_le ?? session.close_le, { jour: jourEcole(maintenant), jourOuverture: jourEcole(new Date(session.ouverture)) });
    return { statut: "ouverte", close_le: dernierJour, fermeture: finDuJour(dernierJour) };
};

const modifierQuestionnaireOuvert = async (id, corps) => {
    await exigerQuestionnairesOuverts();
    const demande = lireChangement(corps);
    return enTransaction(async (transaction) => {
        // Verrou exclusif : les envois en cours finissent avant la fermeture, les suivants la voient
        const session = await SessionQuiz.findByPk(id, { transaction, lock: transaction.LOCK.UPDATE });
        if (!session) throw new ErreurMetier("Passation introuvable", 404);
        const maj = changementsDe(session, demande, new Date());
        if (Object.keys(maj).length) await session.update(maj, { transaction });
        return vuePassation(session);
    });
};

export const modifierPassation = async (user, id, demande = {}) => {
    const session = await sessionDe(user, id);
    return estQuestionnaire(session) ? modifierQuestionnaireOuvert(session.id_session, demande) : modifierSession(user, id, demande);
};

/**
 * Liste des passations : un questionnaire y porte son nombre de réponses, jamais de moyenne. Il en
 * disparaît quand l'école a fermé les questionnaires, comme il disparaît de la banque.
 */
export const listerPassations = async (user, filtres) => {
    const sessions = await listerSessions(user, { id_questionnaire: lireFiltre(filtres?.id_questionnaire, "Quiz") });
    if (!sessions.some(estQuestionnaire)) return sessions;
    const actifs = await questionnairesActifs();
    const anonymes = sessions.filter((s) => estQuestionnaire(s) && s.anonyme).map((s) => s.id_session);
    const lignes = actifs && anonymes.length ? await ReponseAnonyme.count({ where: { id_session: anonymes }, group: ["id_session"] }) : [];
    const nombres = new Map(lignes.map((l) => [Number(l.id_session), Number(l.count)]));
    return sessions
        .filter((s) => actifs || !estQuestionnaire(s))
        .map((s) => {
            if (!estQuestionnaire(s)) return s;
            const reponses = s.anonyme ? nombres.get(s.id_session) ?? 0 : s.copies_rendues;
            return { ...s, ...champsPropres(s), reponses, copies_rendues: reponses, copies_en_cours: 0, moyenne: null };
        });
};
