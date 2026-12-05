import { ErreurMetier } from "../planning/enseignements.js";
import { SIGNATURES, nomSur } from "../../utils/fichiers.js";
import { SIGNATURES_DOCUMENT, TAILLE_MAX_DOCUMENT, empreinte } from "../bibliotheque/fichiers.js";

/**
 * Fichiers d'un devoir (COU-02) : le jeu de la Bibliothèque (PDF, Word, PowerPoint, 20 Mo,
 * signature magique, y compris OLE) plus les images déjà connues de utils/fichiers.js (question 3).
 */

const IMAGES = ["image/png", "image/jpeg", "image/webp"];

export const SIGNATURES_DEVOIR = { ...SIGNATURES_DOCUMENT };
for (const type of IMAGES) SIGNATURES_DEVOIR[type] = SIGNATURES[type];

/** Types MIME acceptés pour un énoncé ou une copie. */
export const TYPES_FICHIER_DEVOIR = Object.keys(SIGNATURES_DEVOIR);

/** 20 Mo, comme la Bibliothèque. */
export const TAILLE_MAX_DEVOIR = TAILLE_MAX_DOCUMENT;

export { empreinte };

/**
 * Vérifie un fichier reçu et rend { nom, type_mime, taille, contenu, empreinte }.
 * @param {{ contenu: Buffer, type: string, nom: string }} fichier
 */
export const verifierFichierDevoir = ({ contenu, type, nom }) => {
    const typeMime = String(type ?? "").split(";")[0].trim().toLowerCase();
    const signature = Object.hasOwn(SIGNATURES_DEVOIR, typeMime) ? SIGNATURES_DEVOIR[typeMime] : null;
    if (!signature) throw new ErreurMetier("Fichier : PDF, Word, PowerPoint ou image seulement", 415);
    if (!Buffer.isBuffer(contenu) || !contenu.length) throw new ErreurMetier("Le fichier est vide", 400);
    if (contenu.length > TAILLE_MAX_DEVOIR) throw new ErreurMetier("Fichier trop volumineux : 20 Mo au plus", 413);
    if (!signature(contenu)) throw new ErreurMetier("Le contenu du fichier ne correspond pas à son type", 415);
    return { nom: nomSur(nom), type_mime: typeMime, taille: contenu.length, contenu, empreinte: empreinte(contenu) };
};
