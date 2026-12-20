// Valide les valeurs de l'API avant leur écriture dans le registre des évaluations.
import { ErreurMetier } from "../planning/enseignements.js";
import { comparer, lireDecimal, zero } from "./decimaux.js";

export const invalide = (message) => new ErreurMetier(message, 400, "evaluation_invalide");
export const introuvable = () => new ErreurMetier("Évaluation introuvable.", 404, "evaluation_introuvable");
export const refuse = () => new ErreurMetier("Cette action n'est pas autorisée.", 403, "evaluation_interdite");
export const conflit = (message, code = "evaluation_conflit") => new ErreurMetier(message, 409, code);

export function identifiant(valeur) {
    if (
        !["string", "number"].includes(typeof valeur) || !/^\d{1,10}$/.test(String(valeur))
        || Number(valeur) < 1 || Number(valeur) > 2147483647
    ) throw invalide("Identifiant invalide.");
    return Number(valeur);
}

export function objet(valeur) {
    if (!valeur || typeof valeur !== "object" || Array.isArray(valeur)) throw invalide("Objet attendu.");
    return valeur;
}

export function liste(valeur) {
    if (!Array.isArray(valeur)) throw invalide("Liste attendue.");
    return valeur;
}

export function texte(valeur, longueur) {
    if (typeof valeur !== "string" || !valeur.trim() || valeur.trim().length > longueur) {
        throw invalide("Texte manquant ou trop long.");
    }
    return valeur.trim();
}

export function booleen(valeur) {
    if (typeof valeur !== "boolean") throw invalide("Valeur booléenne attendue.");
    return valeur;
}

export function decimal(valeur, { positif = false, maximum } = {}) {
    if (!["number", "string"].includes(typeof valeur) || !/^\d{1,8}(?:\.\d{1,6})?$/.test(String(valeur))) {
        throw invalide("Saisissez un nombre avec au plus six décimales.");
    }
    const nombre = lireDecimal(valeur);
    if ((positif && comparer(nombre, zero) === 0) || (maximum != null && comparer(nombre, lireDecimal(maximum)) > 0)) {
        throw invalide("Valeur hors du barème autorisé.");
    }
    return String(valeur);
}

export function pagination(query) {
    const page = identifiant(query.page ?? 1);
    const limite = identifiant(query.limite ?? 20);
    if (limite > 100) throw invalide("La limite doit être comprise entre 1 et 100.");
    return { page, limite, offset: (page - 1) * limite };
}
