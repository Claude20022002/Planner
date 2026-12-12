import { Op } from "sequelize";
import { Evenement } from "../../models/index.js";
import { retirerHoraire } from "./apercuHoraire.js";
import { avisRetour } from "./avisHoraire.js";

/**
 * Périodes saisonnières (EDT-02) : un événement du calendrier dont le type porte une variante
 * de la grille horaire (aujourd'hui « ramadan » ; « hiver » et « été » viendront avec EDT-02b).
 * Règles de déclaration, décidées par le chef le 5 déc. :
 * - portée « établissement » seulement (réponse 5) ;
 * - toujours non bloquante : une période change les heures, elle n'interdit pas les séances (réponse 14) ;
 * - une seule période saisonnière par date (réponse 6) ;
 * - créée « à confirmer » ; des dates changées la remettent « à confirmer » (réponses 4 et 7).
 * Seule la confirmation, après l'aperçu (apercuHoraire.js), applique ses heures. Retirer une période
 * confirmée (dates ou type changés, suppression) prévient ceux dont une séance reprend ses heures normales.
 */

export const TYPES_SAISONNIERS = ["ramadan"];

export const estSaisonnier = (type) => TYPES_SAISONNIERS.includes(type);

const memesDates = (a, b) => a.date_debut === b.date_debut && a.date_fin === b.date_fin;

/**
 * Applique les règles à `data` (création si `existant` est absent, sinon modification) :
 * corrige `bloque_affectations` et `date_confirmee`, et renvoie une phrase d'erreur ou null.
 * Un événement d'un autre type passe sans changement.
 */
export const preparerPeriode = async (data, existant = null, { transaction } = {}) => {
    if (!estSaisonnier(data.type_evenement)) return null;
    if ((data.portee || "etablissement") !== "etablissement") {
        return "Une période saisonnière s'applique à tout l'établissement : choisissez la portée « établissement ».";
    }
    const autre = await Evenement.findOne({
        where: {
            type_evenement: TYPES_SAISONNIERS,
            date_debut: { [Op.lte]: data.date_fin },
            date_fin: { [Op.gte]: data.date_debut },
            ...(existant ? { id_evenement: { [Op.ne]: existant.id_evenement } } : {}),
        },
        transaction,
    });
    if (autre) {
        return `« ${autre.titre} » (du ${autre.date_debut} au ${autre.date_fin}) couvre déjà une partie de ces dates. Une seule période saisonnière par date : découpez ou décalez la période.`;
    }
    data.bloque_affectations = false;
    // Seul l'aperçu confirme : une modification garde l'état, sauf si les dates ou le type changent
    const inchangee = existant && estSaisonnier(existant.type_evenement) && memesDates(existant, data);
    data.date_confirmee = inchangee ? existant.date_confirmee : false;
    return null;
};

/** Vrai si la modification `data` retire ses heures à une période confirmée (dates ou type changés). */
export const quitteSonHoraire = (existant, data) =>
    estSaisonnier(existant.type_evenement) && existant.date_confirmee && !(estSaisonnier(data.type_evenement) && data.date_confirmee);

/**
 * Modifie (`champs`) ou supprime (`champs` absent) une période saisonnière. Si elle était confirmée,
 * un avis va à ceux dont une séance reprend ses heures normales (réponse 7). Rend { evenement, avis }.
 */
export const retirerPeriode = async (evenement, champs = null) => {
    const { evenement: apres, changees } = await retirerHoraire(evenement.id_evenement, (ev, transaction) =>
        champs ? ev.update(champs, { transaction }) : ev.destroy({ transaction })
    );
    // L'avis cite les dates d'avant la modification
    const avis = await avisRetour(evenement, changees, { supprimee: !champs });
    return { evenement: apres, avis };
};
