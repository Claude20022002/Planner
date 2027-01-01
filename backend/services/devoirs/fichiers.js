import { typesDeNature } from "../../../shared/devoirs/natures.js";
import { TYPES_IMAGES, normaliserType, verifierFichier } from "../../utils/fichiers.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { TYPES_FICHIER_DOCUMENT, TAILLE_MAX_DOCUMENT, empreinte } from "../bibliotheque/fichiers.js";

/**
 * Fichiers d'un devoir (COU-02) : le jeu de la Bibliothèque (PDF, Word, PowerPoint, 20 Mo,
 * signature magique, y compris OLE) plus les images déjà connues de utils/fichiers.js (question 3).
 */

/** Types MIME acceptés pour un énoncé. */
export const TYPES_FICHIER_DEVOIR = [...TYPES_FICHIER_DOCUMENT, ...TYPES_IMAGES];

/**
 * Types d'une copie sans nature choisie : ceux de l'énoncé, sans les anciens .doc et .ppt (décision du chef, 31 déc.).
 * Ces anciens formats peuvent porter des macros sans que leur nom le dise.
 */
export const TYPES_COPIE_DEVOIR = typesDeNature(null);

const REFUS_PAR_NATURE = {
    rapport: "Copie refusée : ce devoir attend un rapport, en PDF ou en Word (.docx). Un ancien fichier .doc s'enregistre d'abord en .docx ou PDF.",
    presentation: "Copie refusée : ce devoir attend une présentation, en PowerPoint (.pptx) ou en PDF. Un ancien fichier .ppt s'enregistre d'abord en .pptx ou PDF.",
    manuscrit: "Copie refusée : ce devoir attend un travail écrit à la main, en photo (JPEG, PNG ou WebP) ou en PDF.",
};
const REFUS_COPIE = "Copie refusée : envoyez un PDF, un document Word (.docx), une présentation PowerPoint (.pptx) ou une image. Un ancien fichier .doc ou .ppt s'enregistre d'abord en .docx, .pptx ou PDF.";

/** Phrase montrée à l'étudiant quand son fichier n'a pas un format du devoir : elle dit quoi envoyer. */
export const refusCopie = (nature) => REFUS_PAR_NATURE[nature] ?? REFUS_COPIE;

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

/** Copie vérifiée d'après la nature du devoir lue en base (COU-19) : type annoncé, puis contenu. */
export const verifierCopieDevoir = (fichier, nature = null) => {
    const types = typesDeNature(nature);
    if (!types.includes(normaliserType(fichier.type))) throw new ErreurMetier(refusCopie(nature), 400);
    return verifier(fichier, types);
};
