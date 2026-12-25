import crypto from "node:crypto";
import { verifierFichier } from "../../utils/fichiers.js";

/**
 * Vérification d'un fichier déposé dans la Bibliothèque (BIB-05, plan § 6.1), reçu en corps brut :
 * PDF, Word ou PowerPoint (règle de StudyLib, StoreDocumentRequest), 20 Mo au plus. Le contenu doit
 * porter la signature de son type : un exécutable renommé en « .pdf » est refusé. Les formats
 * anciens (.doc, .ppt) sont des fichiers OLE, que utils/fichiers.js ne connaît pas.
 */

export const TAILLE_MAX_DOCUMENT = 20 * 1024 * 1024;

export const TYPES_FICHIER_DOCUMENT = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.ms-powerpoint",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
];

/** Empreinte SHA-256 d'un contenu, en hexadécimal (64 caractères). */
export const empreinte = (contenu) => crypto.createHash("sha256").update(contenu).digest("hex");

/**
 * Vérifie un fichier reçu et rend { nom, type_mime, taille, contenu, empreinte }.
 * @param {{ contenu: Buffer, type: string, nom: string }} fichier
 */
export const verifierDocument = (fichier) => ({
    ...verifierFichier(fichier, { types: TYPES_FICHIER_DOCUMENT, tailleMax: TAILLE_MAX_DOCUMENT, libelleTypes: "PDF, Word ou PowerPoint" }),
    empreinte: empreinte(fichier.contenu),
});
