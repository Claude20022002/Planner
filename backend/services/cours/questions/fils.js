/** Sélection des fils et de leur réponse dans un couple déjà autorisé. */
import { Op, Transaction } from "sequelize";
import { QuestionClasse, ReponseQuestionClasse } from "../../../models/index.js";
import { enTransaction } from "../../../models/acces.js";
import { classeQuestions } from "./droits.js";
import { identifiant, introuvable } from "./regles.js";

export const dansTransaction = (action) => enTransaction({ isolationLevel: Transaction.ISOLATION_LEVELS.READ_COMMITTED }, action);
export const coupleDuFil = ({ id_cours, id_groupe }) => ({ id_cours, id_groupe });

export const filsDuCouple = (classe, visible = true) => ({
    ...coupleDuFil(classe), id_filiere: classe.id_filiere, ...(classe.annee && { id_annee: classe.annee.id_annee }),
    expire_le: { [Op.gt]: classe.jour }, ...(visible && { visible: true }),
});

export const chargerFil = async (classe, idQuestion, { moderation = false, transaction } = {}) => {
    const fil = await QuestionClasse.findOne({
        where: { ...filsDuCouple(classe, !moderation), id_question: identifiant(idQuestion) },
        transaction, lock: transaction?.LOCK.UPDATE,
    });
    if (!fil) throw introuvable();
    return fil;
};

export const chargerReponse = (fil, transaction) => ReponseQuestionClasse.findOne({
    where: { id_question: fil.id_question }, transaction, lock: transaction?.LOCK.UPDATE,
});

export const modifierFil = (user, cible, action, { moderation = false, maintenant = new Date() } = {}) => dansTransaction(async (transaction) => {
    const classe = await classeQuestions(user, cible, { moderation, transaction, maintenant });
    const fil = await chargerFil(classe, cible.idQuestion, { moderation, transaction });
    const reponse = await chargerReponse(fil, transaction);
    return action({ classe, fil, reponse, transaction, maintenant });
});
