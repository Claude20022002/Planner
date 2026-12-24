// Envoie l'alerte DOC-03 une fois le changement d'état validé.
import { ModeleDocument } from "../../models/index.js";
import { creerNotification } from "../../utils/notificationHelper.js";
import { alerteDe, lienDemande, titreDemande } from "./demandesVues.js";

/** Un échec de notification ne défait pas le geste enregistré. */
export async function prevenirDemande(geste, demande, ancienMode) {
    try {
        const modele = demande.id_modele && await ModeleDocument.findByPk(demande.id_modele, { attributes: ["titre"] });
        const alerte = alerteDe(geste, demande, titreDemande(demande, modele), ancienMode);
        if (alerte) await creerNotification({ id_user: demande.id_user, ...alerte, lien: lienDemande(demande.id_demande) });
    } catch (erreur) {
        console.error("Alerte de la demande de document :", erreur.message);
    }
}
