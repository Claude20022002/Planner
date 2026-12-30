// Rôle : lecture stricte des deux clés de connexion (identifiant, adresse), sans accès à la base.
import { IDENTIFIANT_MAX, SAISIE_MAX, identifiantPropre } from "../../shared/identifiant.js";
import { isValidEmail } from "./validationHelper.js";

/** La saisie d'une connexion : « identifiant » pour les clients d'aujourd'hui, « email » pour les applications déjà installées. */
export const saisieDe = (req) => req.body?.identifiant ?? req.body?.email;

/** L'adresse, déjà nettoyée : sa longueur et sa forme. Renvoie null si valide. */
export const verifierAdresse = (email) => {
    if (email.length > IDENTIFIANT_MAX) return `L'adresse dépasse ${IDENTIFIANT_MAX} caractères`;
    return isValidEmail(email) ? null : "L'email doit être valide";
};

/**
 * Identifiant ou adresse à enregistrer : un texte (ou un nombre, qu'un tableur rend tel quel), sans
 * caractère invisible. Vide si rien n'est donné ; null si ce n'est ni un texte ni un nombre, ou si le
 * texte reçu est trop long pour être nettoyé.
 */
export const cleAEnregistrer = (valeur) => {
    if (valeur === null || valeur === undefined) return "";
    if (typeof valeur !== "string" && !Number.isFinite(valeur)) return null;
    const texte = String(valeur);
    return texte.length > SAISIE_MAX ? null : identifiantPropre(texte);
};

/** Ce qu'une saisie laisse au journal et aux compteurs : nettoyé et borné, jamais le texte brut. */
export const cleBornee = (saisie) => identifiantPropre(saisie.slice(0, SAISIE_MAX)).slice(0, IDENTIFIANT_MAX);
