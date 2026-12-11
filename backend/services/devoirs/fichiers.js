import { TYPES_IMAGES, verifierFichier } from "../../utils/fichiers.js";
import { TYPES_FICHIER_DOCUMENT, TAILLE_MAX_DOCUMENT, empreinte } from "../bibliotheque/fichiers.js";

/**
 * Fichiers d'un devoir (COU-02) : le jeu de la Bibliothèque (PDF, Word, PowerPoint, 20 Mo,
 * signature magique, y compris OLE) plus les images déjà connues de utils/fichiers.js (question 3).
 */

/** Types MIME acceptés pour un énoncé ou une copie. */
export const TYPES_FICHIER_DEVOIR = [...TYPES_FICHIER_DOCUMENT, ...TYPES_IMAGES];

/** 20 Mo, comme la Bibliothèque. */
export const TAILLE_MAX_DEVOIR = TAILLE_MAX_DOCUMENT;

export { empreinte };

/**
 * Vérifie un fichier reçu et rend { nom, type_mime, taille, contenu, empreinte }.
 * @param {{ contenu: Buffer, type: string, nom: string }} fichier
 */
export const verifierFichierDevoir = (fichier) => ({
    ...verifierFichier(fichier, { types: TYPES_FICHIER_DEVOIR, tailleMax: TAILLE_MAX_DEVOIR, libelleTypes: "PDF, Word, PowerPoint ou image" }),
    empreinte: empreinte(fichier.contenu),
});
