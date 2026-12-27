/**
 * Donner plus de temps pour un devoir fichier (COU-02, lot 2) : à toute la classe, ou à un étudiant.
 * Jamais moins de temps (question 22). Une copie déjà déposée dans le nouveau délai n'est plus en retard.
 * Le délai d'un étudiant n'a pas de motif (question 23).
 */
import { enTransaction } from "../../models/acces.js";
import { DelaiDevoir, Devoir, DevoirRendu } from "../../models/index.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { etudiantsVises, exigerGestion } from "./accesDevoir.js";
import { notifierDelaiAccorde, notifierPlusDeTemps } from "./notificationsFichier.js";
import { dateAVenir, echeancesDe, enTeteDevoir, estEnRetard, lireRegle, retireDuTemps } from "./reglesRetard.js";

const refusReduction = () => new ErreurMetier("Vous pouvez seulement donner plus de temps", 400, "DELAI_REDUIT");

/** Relit les copies marquées en retard d'après les nouvelles dates. */
const recompterRetards = async (devoir, transaction, idUser) => {
    const tardifs = await DevoirRendu.findAll({ where: { id_devoir: devoir.id_devoir, en_retard: true, ...(idUser ? { id_user: idUser } : {}) }, transaction });
    if (!tardifs.length) return;
    const delais = await DelaiDevoir.findAll({ where: { id_devoir: devoir.id_devoir }, transaction });
    for (const rendu of tardifs) {
        const accorde = delais.find((d) => d.id_user === rendu.id_user)?.jusqu_au ?? null;
        if (!estEnRetard(echeancesDe(devoir, accorde), rendu.rendu_le)) await rendu.update({ en_retard: false }, { transaction });
    }
};

/** Change la date limite, la règle ou la fermeture. Un champ absent garde sa valeur. */
export const modifierEcheance = async (user, id, donnees = {}) => {
    const { id_devoir: idDevoir } = await exigerGestion(user, id);
    const devoir = await enTransaction(async (transaction) => {
        // Verrouillé : deux enseignants qui changent la date ensemble ne se retirent pas de temps
        const ligne = await Devoir.findByPk(idDevoir, { transaction, lock: transaction.LOCK.UPDATE });
        const avant = echeancesDe(ligne);
        const demandee = donnees.date_limite === undefined ? avant.limite : new Date(donnees.date_limite ?? NaN);
        const memeLimite = demandee.getTime() === avant.limite.getTime();
        const date_limite = memeLimite ? avant.limite : dateAVenir(donnees.date_limite, "date_limite doit être une date à venir (un an au plus)");
        const regle = lireRegle({ regle_retard: donnees.regle_retard ?? ligne.regle_retard, date_fermeture: donnees.date_fermeture ?? ligne.date_fermeture }, date_limite);
        const apres = echeancesDe({ date_limite, ...regle });
        if (retireDuTemps(avant, apres)) throw refusReduction();
        if (memeLimite && apres.fermeture?.getTime() === avant.fermeture?.getTime()) throw new ErreurMetier("Choisissez une date plus tardive", 400);
        await ligne.update({ date_limite, ...regle }, { transaction });
        await recompterRetards(ligne, transaction);
        return ligne;
    });
    const notifies = await notifierPlusDeTemps(devoir, echeancesDe(devoir), await etudiantsVises(devoir));
    return { devoir: enTeteDevoir(devoir), notifies };
};

/** Accorde ou prolonge le délai d'un étudiant de la classe. */
export const accorderDelai = async (user, id, idUser, donnees = {}) => {
    const devoir = await exigerGestion(user, id);
    const idCible = Number(idUser);
    if (!Number.isInteger(idCible) || !(await etudiantsVises(devoir)).includes(idCible)) throw new ErreurMetier("Devoir introuvable", 404);
    const jusquAu = dateAVenir(donnees.jusqu_au, "Le délai doit être une date à venir (un an au plus)");
    await enTransaction(async (transaction) => {
        await Devoir.findByPk(devoir.id_devoir, { transaction, lock: transaction.LOCK.UPDATE });
        const rendu = await DevoirRendu.findOne({ where: { id_devoir: devoir.id_devoir, id_user: idCible }, transaction });
        if (rendu && rendu.note !== null) throw new ErreurMetier("La copie est déjà notée", 409);
        const existant = await DelaiDevoir.findOne({ where: { id_devoir: devoir.id_devoir, id_user: idCible }, transaction });
        if (jusquAu <= echeancesDe(devoir, existant?.jusqu_au).limite) throw refusReduction();
        if (existant) await existant.update({ jusqu_au: jusquAu }, { transaction });
        else await DelaiDevoir.create({ id_devoir: devoir.id_devoir, id_user: idCible, jusqu_au: jusquAu }, { transaction });
        await recompterRetards(devoir, transaction, idCible);
    });
    await notifierDelaiAccorde(devoir, idCible, jusquAu);
    return { id_user: idCible, jusqu_au: jusquAu };
};
