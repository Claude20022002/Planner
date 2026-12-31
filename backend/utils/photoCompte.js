// Vérifie la photo d'un compte : une petite image écrite dans la demande, jamais une adresse.
import { TYPES_IMAGES, verifierFichier } from "./fichiers.js";
import { ErreurMetier } from "../services/planning/enseignements.js";

export const TAILLE_MAX_PHOTO = 200 * 1024;
const LONGUEUR_MAX = Math.ceil(TAILLE_MAX_PHOTO / 3) * 4 + 40;
const IMAGE = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/]+={0,2})$/;
const refuser = (message) => { throw new ErreurMetier(message, 400, "PHOTO_REFUSEE"); };

/** Rend la photo vérifiée, ou null pour la retirer. Une photo plus lourde ou d'un autre type est refusée. */
export const photoVerifiee = (valeur) => {
    if (valeur === null || valeur === "") return null;
    if (typeof valeur !== "string") return refuser("Photo : PNG, JPEG ou WebP seulement");
    if (valeur.length > LONGUEUR_MAX) return refuser("Photo : 200 Ko au plus");
    const [, type, donnees] = IMAGE.exec(valeur) ?? [];
    if (!donnees) return refuser("Photo : PNG, JPEG ou WebP seulement");
    const regles = { types: TYPES_IMAGES, tailleMax: TAILLE_MAX_PHOTO, libelleTypes: "PNG, JPEG ou WebP", tailleLisible: "200 Ko" };
    try {
        verifierFichier({ contenu: Buffer.from(donnees, "base64"), type, nom: "photo" }, regles);
    } catch (erreur) {
        return refuser(erreur.message);
    }
    return valeur;
};
