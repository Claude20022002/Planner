/**
 * Thème d'un devoir fichier (COU-16) : une section de la classe à laquelle il est donné, facultative.
 * Un devoir donné à tout le module n'a pas de classe, donc pas de thème.
 */
import { ErreurMetier } from "../planning/enseignements.js";
import { estOuvert } from "../cours/ouverture.js";
import { sectionGeree } from "../cours/sections.js";

export const ATTRIBUTS_THEME = ["id_section", "titre", "nature", "visible", "visible_du", "visible_jusqu_au"];

/** La section choisie, vérifiée : gérée par l'enseignant et de la même classe que le devoir ; nul sans choix. */
export const themeDuDevoir = async (user, idSection, { cours, groupe }) => {
    if (idSection === undefined || idSection === null || idSection === "") return null;
    if (!groupe) throw new ErreurMetier("Choisissez une classe pour ranger ce devoir dans une section", 400);
    const { section } = await sectionGeree(user, idSection);
    if (section.id_cours !== cours.id_cours || section.id_groupe !== groupe.id_groupe) {
        throw new ErreurMetier("Cette section appartient à une autre classe : choisissez une section de la classe du devoir", 400);
    }
    return section;
};

export const vueTheme = (section) => (section ? { id_section: section.id_section, titre: section.titre, nature: section.nature ?? null } : null);

/** Un thème fermé à l'étudiant ne lui est pas nommé : le devoir se lit alors sans thème. */
export const themePourEtudiant = (section) => (section && estOuvert(section) ? vueTheme(section) : null);
