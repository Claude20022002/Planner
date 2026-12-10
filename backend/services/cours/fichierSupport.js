/** Lien du fichier d'un support de cours : la Bibliothèque de Planner d'abord, StudyLib sinon. */
import { trouverParUid } from "../bibliotheque/documents.js";
import { lienSigne } from "../bibliotheque/stockage.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { lienDocument } from "./studylib.js";

/**
 * Tranche « lecture » de BIB-07 (docs/conception/application/mob-ab-c-supports-planner.md).
 * `support.id_document` est l'uid d'un document de la Bibliothèque de Planner (les UUID repris de
 * StudyLib sont gardés tels quels, BIB-05 § 3.3) ou un document de StudyLib. L'appelant a déjà
 * vérifié les droits sur la classe. Un document de Planner ne s'ouvre ici que s'il est du cours de
 * la section et n'a pas été refusé ; sinon, « Support introuvable », sans passer à StudyLib.
 * Rend `{ url, taille }` : la taille est connue pour un document de Planner, null pour StudyLib.
 * L'ouverture n'entre pas dans les téléchargements de la Bibliothèque (COU-05 la note déjà).
 */
export const lienFichierSupport = async (support, user) => {
    const document = await trouverParUid(support.id_document);
    if (!document) return { url: await lienDocument(support.id_document, user.id_user), taille: null };
    if (Number(document.id_cours) !== Number(support.section.id_cours) || document.statut === "refuse") {
        throw new ErreurMetier("Support introuvable", 404);
    }
    const url = await lienSigne(document.cle_fichier, { nom: document.nom_fichier, type_mime: document.type_mime });
    return { url, taille: document.taille };
};
