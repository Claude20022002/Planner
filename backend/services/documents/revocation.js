import { DocumentDelivre } from "../../models/index.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { LIMITES_DOCUMENT } from "../../../shared/documents.js";
import { journaliser } from "../journalSecurite.js";
import { documentIntrouvable, exigerAdmin, presenterDocument } from "./commun.js";

/**
 * Révocation d'un document délivré (DOC-02, plan Q4 et Q18) : l'administration seule, un motif
 * obligatoire pour l'audit, et rien d'autre. Le statut ne fait pas partie du sceau — il change
 * après la délivrance — donc révoquer ne touche ni le contenu figé, ni l'empreinte HMAC.
 *
 * Irréversible par conception : on ne « dé-révoque » pas, on délivre un nouveau document. La page
 * publique annonce la révocation et sa date ; le motif reste interne à l'école.
 */

/**
 * Trace de la révocation par le journal de sécurité, dont la liste d'événements est fermée :
 * « document_revoque » y est déclaré (services/journalSecurite.js). Le service ne lève jamais :
 * un journal muet ne bloque pas l'action journalisée.
 */
const journaliserRevocation = (document, { acteur, motif, contexte }) =>
    journaliser(contexte, {
        evenement: "document_revoque",
        id_user: document.id_user,
        acteur,
        details: { id_document: document.id_document, code: document.code_verification, motif },
    });

/**
 * Révoque un document ; rend la vue d'administration (motif compris). Un document déjà révoqué ou
 * remplacé est refusé en 409 : la révocation ne se rejoue pas et ne s'ajoute pas à un remplacement.
 */
export const revoquerDocument = async (user, id, donnees = {}, contexte = null) => {
    exigerAdmin(user);
    const document = await DocumentDelivre.findByPk(id);
    if (!document) throw documentIntrouvable();
    if (document.statut === "revoque") throw new ErreurMetier("Ce document est déjà révoqué", 409, "DOCUMENT_DEJA_REVOQUE");
    if (document.statut === "remplace") throw new ErreurMetier("Ce document a été remplacé : il n'y a plus rien à révoquer", 409, "DOCUMENT_REMPLACE");

    const motif = String(donnees.motif ?? "").replace(/\s+/g, " ").trim();
    if (motif.length < LIMITES_DOCUMENT.motifMin || motif.length > LIMITES_DOCUMENT.motifMax) {
        throw new ErreurMetier(`Le motif de révocation : ${LIMITES_DOCUMENT.motifMin} à ${LIMITES_DOCUMENT.motifMax} caractères`, 400, "MOTIF_INVALIDE");
    }

    await document.update({ statut: "revoque", revoque_le: new Date(), revoque_par: user.id_user, motif_revocation: motif });
    await journaliserRevocation(document, { acteur: user, motif, contexte });
    return presenterDocument(document, { admin: true });
};
