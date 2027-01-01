/** Visibilité à la création d'un fichier ou d'un lien de cours. */
import { ErreurMetier } from "../planning/enseignements.js";

/** Lit le paramètre de dépôt, avec une valeur unique si le client le fournit. */
export const visibiliteDepot = (adresse) => {
    const debut = adresse.indexOf("?");
    if (debut === -1) return true;
    // Le parseur Express peut ignorer les paramètres au-delà de sa limite.
    const parametres = new URLSearchParams(adresse.slice(debut + 1));
    let visible;
    for (const [nom, valeur] of parametres) {
        if (nom !== "visible" && !nom.startsWith("visible[")) continue;
        if (nom !== "visible" || visible !== undefined || (valeur !== "true" && valeur !== "false")) {
            throw new ErreurMetier("Indiquez une seule valeur « true » ou « false » pour « visible »", 400);
        }
        visible = valeur === "true";
    }
    return visible ?? true;
};

/** Accepte les booléens JSON pour un lien et rend visible par défaut. */
export const visibiliteLien = (visible = true) => {
    if (typeof visible !== "boolean") throw new ErreurMetier("Le champ « visible » doit être un booléen", 400);
    return visible;
};
