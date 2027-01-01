/**
 * Nature du travail d'un devoir fichier (COU-19) : la lire à la création, et ouvrir ensuite le devoir à tous les formats.
 * La table des formats est dans shared/devoirs/natures.js. « Autre travail » s'enregistre vide.
 */
import { NATURE_AUTRE, NATURES } from "../../../shared/devoirs/natures.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { exigerGestion } from "./accesDevoir.js";
import { entierPositif } from "./pointsAVerifier.js";
import { enTeteDevoir } from "./reglesRetard.js";

const refuser = (message, code) => {
    throw new ErreurMetier(message, 400, code);
};

/** Nature reçue, vérifiée dans la liste fermée ; null pour « autre travail » ou rien. */
export const lireNature = (nature) => {
    if (nature === undefined || nature === null) return null;
    if (!NATURES.includes(nature)) refuser("Nature du travail inconnue");
    return nature === NATURE_AUTRE ? null : nature;
};

/** Corps d'un changement : le seul champ `nature`, avec « autre ». Une nature plus étroite refuserait un fichier déjà préparé. */
export const lireCorpsNature = (corps) => {
    if (!corps || typeof corps !== "object" || Array.isArray(corps)) refuser("Nature du travail invalide");
    const champs = Object.keys(corps);
    if (champs.length !== 1 || champs[0] !== "nature") refuser("Seul le champ nature est accepté");
    if (!NATURES.includes(corps.nature)) refuser("Nature du travail inconnue");
    if (corps.nature !== NATURE_AUTRE) refuser("Le devoir est déjà publié : vous pouvez seulement accepter tous les formats", "NATURE_FIGEE");
    return null;
};

/** Passe un devoir publié à « autre travail ». */
export const modifierNature = async (user, id, corps) => {
    const nature = lireCorpsNature(corps);
    const devoir = await exigerGestion(user, entierPositif(id));
    await devoir.update({ nature });
    return { devoir: enTeteDevoir(devoir) };
};
