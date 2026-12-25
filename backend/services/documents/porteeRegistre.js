// Cloisonne les attestations du personnel sur les routes du registre DOC.
import { Op, json, where } from "sequelize";
import { TYPE_ATTESTATION_TRAVAIL } from "../../../shared/documents.js";
import { aDroit } from "../habilitations/matrice.js";
import { DROIT_REVOQUER_DOCUMENTS_ENSEIGNANTS } from "../habilitations/droitsDocuments.js";
import { estEnseignant, litFileEnseignants, traiteFileEnseignants } from "./porteeDemandes.js";
import { documentIntrouvable, exigerAdmin } from "./commun.js";

export const estDocumentEnseignant = (document) => document.contenu_fige?.type === TYPE_ATTESTATION_TRAVAIL;
export const conditionTypeDocument = (operateur, type) => where(json("contenu_fige.type"), { [operateur]: type });

/** Vérifie l'accès par profil et par action, y compris après la suppression du lien au titulaire. */
export function verifierAccesRegistre(user, document, action = "lire") {
    const gestionEtudiant = user.role === "admin";
    const gestionEnseignant = action === "revoquer" ? aDroit(user, DROIT_REVOQUER_DOCUMENTS_ENSEIGNANTS)
        : action === "archiver" ? traiteFileEnseignants(user) : litFileEnseignants(user);
    if (action !== "lire" && !gestionEnseignant && !gestionEtudiant) exigerAdmin(user);
    if (!document) throw documentIntrouvable();
    if (!estDocumentEnseignant(document)) {
        if (!gestionEtudiant && (action !== "lire" || document.id_user !== user.id_user)) throw documentIntrouvable();
        return gestionEtudiant;
    }
    if (gestionEnseignant) return true;
    if (action === "lire" && document.id_user === user.id_user && estEnseignant(user)) return false;
    throw documentIntrouvable();
}

/** Filtre les attestations avant le tri et la limite du registre. */
export function porteeRegistre(user) {
    const conditions = [];
    const enseignant = conditionTypeDocument(Op.eq, TYPE_ATTESTATION_TRAVAIL);
    const etudiant = conditionTypeDocument(Op.ne, TYPE_ATTESTATION_TRAVAIL);
    if (user.role === "admin") conditions.push(etudiant);
    else if (user.role === "etudiant") conditions.push({ [Op.and]: [etudiant, { id_user: user.id_user }] });
    if (litFileEnseignants(user)) conditions.push(enseignant);
    else if (estEnseignant(user)) conditions.push({ [Op.and]: [enseignant, { id_user: user.id_user }] });
    return conditions;
}
