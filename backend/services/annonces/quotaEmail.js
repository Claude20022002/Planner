/**
 * Courriels d'une annonce (COU-12, question 5).
 * Le plafond se compte dans la table Annonce, pour l'auteur, sur le jour civil du fuseau de l'école.
 * L'administration et un responsable de filière ne sont pas plafonnés.
 * Une annonce sans courriel ne compte pas.
 */

import { Op } from "sequelize";
import { Annonce } from "../../models/index.js";
import { FUSEAU_ECOLE } from "../../config/fuseau.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { filieresDuResponsable } from "../planning/droits.js";
import { sendEmail } from "../../utils/sendEmail.js";
import { CODE_QUOTA_EMAIL, bornesJourCivil, fuseauDuJour, maintenant, quotaDepasse } from "./plafondEmail.js";

const MESSAGE_QUOTA = "Vingt annonces avec courriel au plus par jour.";

/** Refuse par 429 ANNONCES_EMAIL_QUOTA quand l'auteur a déjà vingt annonces avec courriel ce jour-là. */
export const refuserSiQuotaEmail = async (user, avecEmail, transaction) => {
    if (!avecEmail) return;
    const responsable = user.role === "enseignant" && (await filieresDuResponsable(user.id_user)).length > 0;
    if (user.role === "admin" || responsable) return;
    const { debut, fin } = bornesJourCivil(maintenant(), fuseauDuJour(FUSEAU_ECOLE));
    const compte = await Annonce.count({
        where: {
            id_user_auteur: user.id_user,
            envoyer_email: true,
            createdAt: { [Op.gte]: debut, [Op.lt]: fin },
        },
        transaction,
    });
    if (quotaDepasse({ compte, avecEmail: true, horsPlafond: false })) {
        throw new ErreurMetier(MESSAGE_QUOTA, 429, CODE_QUOTA_EMAIL);
    }
};

/** Courriels après validation, un par un, sans bloquer ni faire échouer la publication. */
export const envoyerCourriels = (destinataires, annonce, auteur) => {
    const sujet = `[{{ecole}}] ${annonce.titre}`;
    const texte = `${annonce.corps}\n\n${auteur.prenom} ${auteur.nom}\nÀ retrouver dans {{produit}}, rubrique Annonces.`;
    (async () => {
        for (const destinataire of destinataires) {
            if (!destinataire.email) continue;
            try {
                await sendEmail({ to: destinataire.email, subject: sujet, text: texte });
            } catch (error) {
                console.error("E-mail d'annonce impossible :", error.message);
            }
        }
    })();
};
