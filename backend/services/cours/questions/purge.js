/** Conservation de COU-04 et effacement selon le périmètre approuvé par l'école. */
import { Op } from "sequelize";
import { QuestionClasse, ReponseQuestionClasse, SignalementQuestionClasse } from "../../../models/index.js";
import { enTransaction } from "../../../models/acces.js";
import { delaiSignalements, expirationFil, jourEcole } from "./regles.js";

export const purgerQuestionsClasse = (maintenant = new Date()) => enTransaction(async (transaction) => {
    const fils = await QuestionClasse.destroy({ where: { expire_le: { [Op.lte]: jourEcole(maintenant) } }, transaction });
    const signalements = await SignalementQuestionClasse.destroy({
        where: { resolu_le: { [Op.lte]: new Date(maintenant.getTime() - delaiSignalements) } }, transaction,
    });
    return { fils, signalements };
});

/** Une correction du calendrier applique la nouvelle échéance aux fils de cette année. */
export const synchroniserEcheanceQuestions = (idAnnee, dateFin, transaction) =>
    QuestionClasse.update({ expire_le: expirationFil(dateFin) }, { where: { id_annee: idAnnee }, transaction });

/** Utilisable avant l'exposition d'une restauration et par l'anonymisation existante. */
export const effacerContributionsQuestions = (idUser, { transaction } = {}) => {
    const effacer = async (tx) => {
        await QuestionClasse.destroy({ where: { id_user_auteur: idUser }, transaction: tx });
        await ReponseQuestionClasse.destroy({ where: { id_user_auteur: idUser }, transaction: tx });
        await SignalementQuestionClasse.destroy({ where: { id_user_signalant: idUser }, transaction: tx });
        await SignalementQuestionClasse.update(
            { id_user_responsable: null, annulation: null },
            { where: { id_user_responsable: idUser }, transaction: tx },
        );
    };
    return transaction ? effacer(transaction) : enTransaction(effacer);
};
