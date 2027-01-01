// Rôle : texte court et sans mise en forme d'une section ou d'un support de cours (objectif, descriptif).
import { ErreurMetier } from "../planning/enseignements.js";

/** Rend le texte nettoyé, ou `null` s'il est vide. `sujet` ouvre les phrases de refus : « L'objectif », « Le descriptif ». */
export const texteBrut = (valeur, { sujet, max }) => {
    if (valeur === null || valeur === "") return null;
    if (typeof valeur !== "string") throw new ErreurMetier(`${sujet} doit être du texte`, 400);
    const texte = valeur.trim();
    if (Array.from(texte).length > max) throw new ErreurMetier(`${sujet} tient en ${max} caractères au plus`, 400);
    if (/<(?:\/?[a-z]|[!?])/iu.test(texte) || texte.includes("\0")) throw new ErreurMetier(`${sujet} accepte uniquement du texte brut`, 400);
    return texte || null;
};
