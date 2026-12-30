/**
 * Lecture d'une note posée par un enseignant, la même pour les copies de devoirs et celles des quiz :
 * liste fermée de champs, puis un nombre dans les bornes.
 */
import { ErreurMetier } from "../services/planning/enseignements.js";

const refuser = (message) => {
    throw new ErreurMetier(message, 400);
};

/** Un nombre de 0 à `max`, arrondi au centième ; `null` pour toute autre valeur, texte compris. */
export const lireNote = (valeur, max) => (typeof valeur === "number" && valeur >= 0 && valeur <= max ? Math.round(valeur * 100) / 100 : null);

/**
 * Corps d'une demande de notation : `{ [champ]: nombre, commentaire?: texte ou null }`.
 * Rend `{ note, commentaire }`, le commentaire tel que reçu ('' s'il manque) ; toute autre forme : 400.
 * Avec `sansNote`, `null` est accepté et rendu tel quel ; une note absente reste refusée.
 */
export const lireNotation = (corps, { champ, max, message, sansNote = false }) => {
    if (!corps || typeof corps !== "object" || Array.isArray(corps)) refuser(message);
    if (Object.keys(corps).some((cle) => cle !== champ && cle !== "commentaire")) refuser("La demande contient un champ inconnu");
    const note = lireNote(corps[champ], max);
    if (note === null && !(sansNote && corps[champ] === null)) refuser(message);
    const commentaire = corps.commentaire ?? "";
    if (typeof commentaire !== "string") refuser("Le commentaire est un texte");
    return { note, commentaire };
};
