// Droit de gérer la file DOC-03 dans l'école de la session.
export const DROIT_TRAITER_DEMANDES = "documents.demandes.delivrer";

export const DROITS_DOCUMENTS = {
    [DROIT_TRAITER_DEMANDES]: { roles: ["scolarite"], ecriture: true },
};
