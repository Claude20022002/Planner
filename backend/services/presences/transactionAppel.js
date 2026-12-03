/** Verrou de séance partagé par les mutations d'appel et la synchronisation hors ligne. */
import { enTransaction } from "../../models/acces.js";
import { Affectation } from "../../models/index.js";

/** Sérialise les mutations même lorsque la ligne de l'appel n'existe pas encore. */
export const avecAppelVerrouille = (id, travail, options = {}) => enTransaction(options, async (transaction) => {
    const numero = Number(id);
    if (Number.isSafeInteger(numero) && numero > 0) {
        await Affectation.findByPk(numero, { attributes: ["id_affectation"], lock: transaction.LOCK.UPDATE, transaction });
    }
    return travail(transaction);
});

/** Invalide les instantanés précédents, y compris après une modification annulée. */
export const avancerRevision = (id, transaction) =>
    Affectation.increment("revision_appel", { where: { id_affectation: id }, transaction });
