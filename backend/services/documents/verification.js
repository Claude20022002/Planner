import { DocumentDelivre, ModeleDocument } from "../../models/index.js";
import { champsPublies, normaliserCode, statutDeVerification } from "../../../shared/documents.js";
import { sceauValide } from "./empreinte.js";
import { enDate } from "./commun.js";
import { estDocumentEnseignant } from "./porteeRegistre.js";
import { CHAMPS_PUBLICS_TRAVAIL } from "./modeleTravail.js";

/**
 * Vérification publique d'un document par son code (DOC-01, plan § 4.4 ; DOC-02, Q7).
 * Sans compte, sans jeton : un tiers lit le code imprimé, Planner répond ce que le registre dit.
 *
 * L'ordre d'évaluation ne se discute pas — il est celui du plan :
 *  1. code illisible ou inconnu      → `invalide` (rien d'autre) ;
 *  2. sceau HMAC faux                → `altéré`, sans aucun champ : le contenu en base ne vaut plus ;
 *  3. statut révoqué, remplacé, date dépassée, sinon valide → l'état, plus les champs autorisés.
 *
 * Les champs publiés sont l'intersection de la liste blanche du modèle (`champs_publics`, DOC-02 Q6)
 * et de ce que le papier montre (shared/documents.js, champsPublies) : jamais plus que le document
 * lui-même, même si la liste du modèle est mal remplie. La date de révocation est publique ; le
 * motif ne l'est pas.
 */

/** Réponse d'une vérification ; une seule requête de lecture, aucun effet de bord. */
export const verifierParCode = async (codeSaisi) => {
    const code = normaliserCode(codeSaisi);
    if (!code) return { statut: "invalide" };

    const document = await DocumentDelivre.findOne({ where: { code_verification: code } });
    if (!document) return { statut: "invalide" };
    if (!sceauValide(document.contenu_fige, document.empreinte)) return { statut: "altéré" };

    const autorisees = estDocumentEnseignant(document) ? CHAMPS_PUBLICS_TRAVAIL
        : (await ModeleDocument.findByPk(document.id_modele, { attributes: ["champs_publics"] }))?.champs_publics ?? null;
    const statut = statutDeVerification(document);
    const reponse = {
        statut,
        champs: champsPublies(document.contenu_fige, autorisees),
    };
    if (statut === "revoque") reponse.revoque_le = enDate(document.revoque_le);
    return reponse;
};
