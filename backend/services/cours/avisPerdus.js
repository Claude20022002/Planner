// Rôle : COU-20, avenant 1 : prévenir les profs d'une séance que des étudiants sont perdus, sans nom ni nombre, puis effacer l'avis après le cours.
import { Op } from "sequelize";
import { Affectation, Notification } from "../../models/index.js";
import { enTransaction } from "../../models/acces.js";
import { lienAvisPerdus, lireAvisPerdus } from "../../../shared/cours/avisPerdus.js";
import { enseignantsDe } from "../presences/appel.js";
import { groupesDeLaSeance, seancesEnCours } from "./seanceEnCours.js";

/** Un avis par séance et par prof dans ce délai, même si des étudiants retirent puis remettent leur signal. */
export const ATTENTE_AVIS_MS = 10 * 60 * 1000;

const dejaPrevenus = async (profs, lien, maintenant, transaction) => {
    const avis = await Notification.findAll({
        where: { id_user: profs, lien, date_envoi: { [Op.gt]: new Date(maintenant.getTime() - ATTENTE_AVIS_MS) } },
        attributes: ["id_user"], raw: true, transaction,
    });
    return new Set(avis.map((a) => a.id_user));
};

/** `assezDePerdus(transaction)` : la règle du nombre affiché au prof (signaux.js). Rend le nombre de profs prévenus. */
export const prevenirProfs = async (seance, cours, assezDePerdus, maintenant) => {
    const profs = enseignantsDe(seance);
    const [idGroupe] = groupesDeLaSeance(seance);
    if (!profs.length || !idGroupe || !(await assezDePerdus())) return 0;
    const id = seance.id_affectation;
    const lien = lienAvisPerdus(cours.id_cours, idGroupe, id);
    if ((await dejaPrevenus(profs, lien, maintenant)).size === profs.length) return 0;
    return enTransaction(async (transaction) => {
        // Deux appuis au même instant passent l'un après l'autre : le second voit l'avis du premier
        if (!(await Affectation.findByPk(id, { attributes: ["id_affectation"], lock: transaction.LOCK.UPDATE, transaction }))) return 0;
        const prevenus = await dejaPrevenus(profs, lien, maintenant, transaction);
        const avis = profs.filter((p) => !prevenus.has(p)).map((id_user) => ({
            id_user, lien, lue: false, type_notification: "info", date_envoi: maintenant,
            titre: "Des étudiants sont perdus", message: `Certains ne suivent plus dans ${cours.nom_cours}.`,
        }));
        if (avis.length) await Notification.bulkCreate(avis, { individualHooks: true, transaction });
        return avis.length;
    });
};

/** Comme les signaux, un avis ne reste pas après sa séance. */
export const purgerAvisPerdus = async (maintenant = new Date()) => {
    const lignes = await Notification.findAll({ where: { lien: { [Op.like]: "/mes-classes/%?perdu=%" } }, attributes: ["lien"], group: ["lien"], raw: true });
    const finis = [];
    for (const { lien } of lignes) {
        const avis = lireAvisPerdus(lien);
        if (avis && !(await seancesEnCours(avis.idCours, maintenant)).some(({ seance }) => seance.id_affectation === avis.idSeance)) finis.push(lien);
    }
    return finis.length ? Notification.destroy({ where: { lien: finis } }) : 0;
};
