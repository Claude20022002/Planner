// Droit de gérer la file DOC-03 dans l'école de la session.
export const DROIT_TRAITER_DEMANDES = "documents.demandes.delivrer";
export const DROIT_LIRE_DEMANDES_ENSEIGNANTS = "documents.enseignants.demandes.lire";
export const DROIT_TRAITER_DEMANDES_ENSEIGNANTS = "documents.enseignants.demandes.traiter";
export const DROIT_REVOQUER_DOCUMENTS_ENSEIGNANTS = "documents.enseignants.revoquer";

export const DROITS_DOCUMENTS = {
    [DROIT_TRAITER_DEMANDES]: { roles: ["scolarite"], ecriture: true },
    [DROIT_LIRE_DEMANDES_ENSEIGNANTS]: { roles: ["direction"], ecriture: false },
    [DROIT_TRAITER_DEMANDES_ENSEIGNANTS]: { roles: ["direction"], ecriture: true },
    [DROIT_REVOQUER_DOCUMENTS_ENSEIGNANTS]: { roles: ["direction"], ecriture: true },
};
