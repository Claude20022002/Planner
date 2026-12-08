/** Publications, signalements et retraits dans la transaction qui protège leur fil. */
import { QuestionClasse, ReponseQuestionClasse, SignalementQuestionClasse } from "../../../models/index.js";
import { magasinBase } from "../../../middleware/rateLimiterMiddleware.js";
import { ErreurMetier } from "../../planning/enseignements.js";
import { classeQuestions } from "./droits.js";
import { coupleDuFil, dansTransaction, modifierFil } from "./fils.js";
import { recuQuestion, recuReponse } from "./lecture.js";
import { conflit, expirationFil, interdit, introuvable, invalide, referenceDemande, texteBrut } from "./regles.js";

const publications = magasinBase("questions-classe");
const FENETRE = 10 * 60 * 1000;
const PLAFOND = 5;

export const publierQuestion = (user, cible, donnees, maintenant = new Date()) => dansTransaction(async (transaction) => {
    const classe = await classeQuestions(user, cible, { transaction, maintenant });
    const reference_demande = referenceDemande(donnees?.reference_demande);
    const where = { ...coupleDuFil(classe), id_user_auteur: classe.compte.id_user, reference_demande };
    // Le compteur en base verrouille les publications du compte, y compris dans deux classes.
    // Une demande déjà enregistrée est retrouvée après le verrou, sans consommer un nouveau tour.
    const debit = await publications.compter(classe.compte.id_user, FENETRE, maintenant.getTime(), transaction);
    const existante = await QuestionClasse.findOne({ where, transaction });
    if (existante) {
        if (!existante.visible || existante.expire_le <= classe.jour ||
            existante.id_annee !== classe.annee.id_annee || existante.id_filiere !== classe.id_filiere) throw introuvable();
        await publications.retirer(classe.compte.id_user, transaction);
        return { recu: recuQuestion(existante), cree: false };
    }
    if (debit.count > PLAFOND) throw new ErreurMetier("Cinq questions au plus toutes les dix minutes", 429, "PLAFOND_QUESTIONS");
    const fil = await QuestionClasse.create({
        ...where, id_annee: classe.annee.id_annee, id_filiere: classe.id_filiere, role_auteur: classe.compte.role,
        titre: texteBrut(donnees?.titre, 120, "titre"), texte: texteBrut(donnees?.texte, 2000, "question"),
        cree_le: maintenant, expire_le: expirationFil(classe.annee.date_fin),
    }, { transaction });
    return { recu: recuQuestion(fil), cree: true };
});

export const publierReponse = (user, cible, donnees) => modifierFil(user, cible, async ({ classe, fil, reponse, transaction, maintenant }) => {
    if (classe.compte.role !== "enseignant") throw interdit();
    const reference_demande = referenceDemande(donnees?.reference_demande);
    if (reponse) {
        if (!reponse.visible) throw introuvable();
        if (reponse.id_user_auteur === classe.compte.id_user && reponse.reference_demande === reference_demande) {
            return { recu: recuReponse(reponse), cree: false };
        }
        throw conflit("Une réponse a déjà été publiée. Votre saisie peut être conservée.", "QUESTION_DEJA_REPONDUE");
    }
    const creee = await ReponseQuestionClasse.create({
        id_question: fil.id_question, id_user_auteur: classe.compte.id_user, reference_demande,
        texte: texteBrut(donnees?.texte, 2000, "réponse"), cree_le: maintenant,
    }, { transaction });
    return { recu: recuReponse(creee), cree: true };
});

export const retirerQuestion = (user, cible) => modifierFil(user, cible, ({ classe, fil, transaction }) => {
    if (fil.id_user_auteur !== classe.compte.id_user) throw interdit();
    return fil.destroy({ transaction });
});

export const retirerReponse = (user, cible) => modifierFil(user, cible, ({ classe, reponse, transaction }) => {
    if (!reponse?.visible) throw introuvable();
    if (reponse.id_user_auteur !== classe.compte.id_user || classe.compte.role !== "enseignant") throw interdit();
    return reponse.destroy({ transaction });
});

export const signaler = (user, cible, donnees) => modifierFil(user, cible, async ({ classe, fil, reponse, transaction, maintenant }) => {
    const type = donnees?.cible;
    const motif = donnees?.motif;
    if (!["question", "reponse"].includes(type)) throw invalide("cible");
    if (!["contenu_personnel", "comportement", "autre"].includes(motif)) throw invalide("motif");
    if (type === "reponse" && !reponse?.visible) throw introuvable();
    const where = { id_question: fil.id_question, id_user_signalant: classe.compte.id_user, cible: type };
    if (!(await SignalementQuestionClasse.findOne({ where, transaction }))) {
        await SignalementQuestionClasse.create({
            ...where, id_reponse: type === "reponse" ? reponse.id_reponse : null, motif, cree_le: maintenant,
        }, { transaction });
    }
    return { transmis: true };
});
