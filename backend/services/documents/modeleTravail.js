// Installe le modèle réservé et conserve les deux textes d'attestation.
import { ModeleDocument } from "../../models/index.js";
import { TYPE_ATTESTATION_TRAVAIL } from "../../../shared/documents.js";

export const CHAMPS_PUBLICS_TRAVAIL = ["type", "ecole.nom", "delivre_le"];
export const TEXTES_ATTESTATION_TRAVAIL = {
    fr: {
        titre: "Attestation de travail",
        corps: "{{ecole}} atteste que {{prenom}} {{nom}} a enseigné dans l'établissement du {{debut}} au {{fin}} inclus.",
    },
    en: {
        titre: "Certificate of employment",
        corps: "{{ecole}} certifies that {{prenom}} {{nom}} taught at the institution from {{debut}} through {{fin}}.",
    },
};

/** La clé unique permet une installation concurrente et conserve l'état actif existant. */
export async function assurerModeleTravail(transaction) {
    const [modele] = await ModeleDocument.findOrCreate({
        where: { code_catalogue_enseignant: TYPE_ATTESTATION_TRAVAIL },
        defaults: {
            code_type: TYPE_ATTESTATION_TRAVAIL,
            titre: TEXTES_ATTESTATION_TRAVAIL.fr.titre,
            corps_modele: TEXTES_ATTESTATION_TRAVAIL.fr.corps,
            demandable: false,
            champs_publics: CHAMPS_PUBLICS_TRAVAIL,
        },
        transaction,
    });
    return modele;
}
