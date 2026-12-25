import { Op } from "sequelize";
import { JustificatifAbsence, JustificatifSeance } from "../../models/index.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { journaliser } from "../journalSecurite.js";
import { effacerJustificatif } from "./fichier.js";
import { fichierEchu } from "./regles.js";

/**
 * Conservation des fichiers de justificatifs (VSC-03a, plan, question 3) : le fichier est effacé 12 mois
 * après la décision (ou après le dépôt s'il n'a pas été traité). La décision reste avec l'absence ; seul
 * le fichier part. Comme les copies de devoirs (COU-02), l'objet part avant la ligne : si le stockage
 * ne répond pas, la ligne garde sa clé et le passage suivant réessaie.
 */

/** Efface le fichier d'un dépôt et note quand ; la ligne et ses rattachements restent. */
const effacerLeFichier = async (depot, maintenant) => {
    await effacerJustificatif(depot.cle_objet);
    await depot.update({ cle_objet: null, fichier_efface_le: maintenant });
};

/** Passage quotidien : efface les fichiers dont l'échéance est atteinte. Rend leur nombre. */
export const purgerJustificatifs = async (maintenant = new Date(), contexte = null) => {
    const gardes = await JustificatifAbsence.findAll({ where: { fichier_efface_le: null, cle_objet: { [Op.ne]: null } } });
    let retires = 0;
    for (const depot of gardes) {
        if (!fichierEchu(depot.decide_le ?? depot.createdAt, maintenant)) continue;
        try {
            await effacerLeFichier(depot, maintenant);
            retires += 1;
        } catch {
            // La ligne garde sa clé : le passage suivant réessaie
        }
    }
    if (retires) await journaliser(contexte, { evenement: "justificatifs_purges", details: { nombre: retires } });
    return retires;
};

/**
 * Efface tout ce qu'une personne a déposé (anonymisation, retrait du compte) : fichiers d'abord, puis
 * rattachements et dépôts. Une panne du stockage laisse tout en place et empêche la suite.
 */
export const effacerJustificatifsDe = async (idUser) => {
    const depots = await JustificatifAbsence.findAll({ where: { id_user: idUser } });
    try {
        for (const depot of depots) if (depot.cle_objet) await effacerJustificatif(depot.cle_objet);
    } catch {
        throw new ErreurMetier("Les justificatifs n'ont pas pu être retirés. Réessayez.", 503, "JUSTIFICATIFS_NON_RETIRES");
    }
    await JustificatifSeance.destroy({ where: { id_user: idUser } });
    await JustificatifAbsence.destroy({ where: { id_user: idUser } });
    return depots.length;
};
