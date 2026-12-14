// Transactions et journal communs aux projets de filière et à leurs livrables.
import { Transaction } from "sequelize";
import { enTransaction } from "../../models/acces.js";
import { ProjetFiliere, Users } from "../../models/index.js";
import { inclureHabilitations } from "../habilitations/roles.js";
import { journaliser } from "../journalSecurite.js";
import { droitsLivrables } from "./droitsLivrablesProjet.js";
import { projetAbsent } from "./reglesProjetsFiliere.js";

export const enLectureProjet = (operation) =>
    enTransaction({ isolationLevel: Transaction.ISOLATION_LEVELS.REPEATABLE_READ }, operation);

export const trouverProjet = async (id, transaction, verrou = false) => {
    const projet = await ProjetFiliere.findByPk(id, { transaction, ...(verrou && { lock: transaction.LOCK.UPDATE }) });
    if (!projet) throw projetAbsent();
    return projet;
};

export const acteurActuel = (user, transaction) => Users.findByPk(user.id_user, { include: inclureHabilitations(), transaction });

export const consignerProjet = (contexte, evenement, user, idProjet, transaction, details = {}) =>
    journaliser(contexte, { evenement, id_user: user.id_user, details: { id_projet: idProjet, ...details } }, { transaction });

export const avecLivrables = (user, id, ecriture, operation) => {
    const executer = ecriture ? enTransaction : enLectureProjet;
    return executer(async (transaction) => {
        const projet = await trouverProjet(id, transaction, ecriture);
        const acteur = await acteurActuel(user, transaction);
        const droits = await droitsLivrables(acteur, projet, transaction);
        return operation({ projet, droits, user: acteur, transaction });
    });
};
