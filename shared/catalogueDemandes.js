// Catalogue DOC-03 et règles communes aux parcours de demande et de délivrance.
import { LIMITES_DEMANDE, MOTIFS_BLOCAGE, TYPE_ATTESTATION_TRAVAIL, limiteDemande } from "./documents.js";

export const CATALOGUE_DEMANDES = Object.freeze({
    convention_stage: "Convention de stage",
    attestation_inscription: "Attestation d'inscription",
    attestation_scolarite: "Attestation de scolarité",
    homologation: "Homologation",
    bulletin: "Bulletin",
    attestation_reussite: "Attestation de réussite",
});

export const CODES_CATALOGUE = Object.freeze(Object.keys(CATALOGUE_DEMANDES));
export const CATALOGUE_ENSEIGNANT = Object.freeze({
    [TYPE_ATTESTATION_TRAVAIL]: "Attestation de travail",
    demande_libre: "Demande libre",
});
export const CODES_CATALOGUE_ENSEIGNANT = Object.freeze(Object.keys(CATALOGUE_ENSEIGNANT));
export const LIBELLE_DEMANDE_MAX = 200;
export const MODES_DELIVRANCE = Object.freeze(["genere", "fichier", "guichet"]);
export const MOTIF_FRAIS = "frais";
export const TEXTE_FRAIS = "Frais de scolarité à régulariser auprès du service financier.";
export const MOTIFS_DEMANDE = Object.freeze([...MOTIFS_BLOCAGE, MOTIF_FRAIS]);

export const MESSAGES_DELIVRANCE = Object.freeze({
    fichier: "Document déposé par l'école. Il n'a pas de code de vérification.",
    guichet: "Prêt à retirer au guichet. Il n'a pas de code de vérification.",
});

export const modePermis = ({ id_modele, code_catalogue }, mode) =>
    id_modele != null || code_catalogue === "bulletin" || code_catalogue === TYPE_ATTESTATION_TRAVAIL
        ? mode === "genere"
        : mode === "fichier" || mode === "guichet";

export const reprisePermise = (etat, mode) =>
    etat === "prete" && (mode === "fichier" || mode === "guichet");

/** DOC-03 conserve le même plafond global, quel que soit l'ancrage de la demande. */
export const limiteCatalogue = (ouvertes, ancrage) => {
    const cle = Object.keys(ancrage)[0];
    if (cle === "id_modele") return limiteDemande(ouvertes, ancrage.id_modele);
    if (ouvertes.some((demande) => demande[cle] === ancrage[cle])) return "doublon";
    return ouvertes.length >= LIMITES_DEMANDE.ouvertesMax ? "trop" : null;
};
