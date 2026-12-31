import { TYPES_IMAGES, verifierFichier } from "../../utils/fichiers.js";
import { TYPES_FICHIER_DOCUMENT, TAILLE_MAX_DOCUMENT, empreinte } from "../bibliotheque/fichiers.js";

/**
 * Fichiers d'un devoir (COU-02) : le jeu de la Bibliothèque (PDF, Word, PowerPoint, 20 Mo,
 * signature magique, y compris OLE) plus les images déjà connues de utils/fichiers.js (question 3).
 */

/** Types MIME acceptés pour un énoncé. */
export const TYPES_FICHIER_DEVOIR = [...TYPES_FICHIER_DOCUMENT, ...TYPES_IMAGES];

/** Anciens formats de Word et de PowerPoint : ils peuvent porter des macros sans que leur nom le dise. */
const ANCIENS_FORMATS = ["application/msword", "application/vnd.ms-powerpoint"];

/** Types d'une copie : ceux de l'énoncé, sans les anciens formats (décision du chef, 31 déc.). */
export const TYPES_COPIE_DEVOIR = TYPES_FICHIER_DEVOIR.filter((type) => !ANCIENS_FORMATS.includes(type));

export const REFUS_COPIE = "Copie refusée : envoyez un PDF, un document Word (.docx), une présentation PowerPoint (.pptx) ou une image. Un ancien fichier .doc ou .ppt s'enregistre d'abord en .docx, .pptx ou PDF.";

/** 20 Mo, comme la Bibliothèque. */
export const TAILLE_MAX_DEVOIR = TAILLE_MAX_DOCUMENT;

export { empreinte };

/**
 * Vérifie un fichier reçu et rend { nom, type_mime, taille, contenu, empreinte }.
 * @param {{ contenu: Buffer, type: string, nom: string }} fichier
 */
const verifier = (fichier, types) => ({
    ...verifierFichier(fichier, { types, tailleMax: TAILLE_MAX_DEVOIR, libelleTypes: "PDF, Word, PowerPoint ou image" }),
    empreinte: empreinte(fichier.contenu),
});

export const verifierFichierDevoir = (fichier) => verifier(fichier, TYPES_FICHIER_DEVOIR);

export const verifierCopieDevoir = (fichier) => verifier(fichier, TYPES_COPIE_DEVOIR);
