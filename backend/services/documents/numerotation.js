import { randomInt } from "node:crypto";
import { ALPHABET_CODE, CODE_CARACTERES, CODE_GROUPE } from "../../../shared/documents.js";

/**
 * Codes de vérification (DOC-01, plan Q6) : douze caractères tirés au hasard dans un alphabet sans
 * I, O, 0 ni 1 (ils se confondent au guichet), imprimés en trois groupes de quatre. Le code n'est
 * dérivé ni de l'identité, ni d'un compteur : il ne se devine pas, et 32^12 combinaisons rendent
 * l'énumération sans intérêt — le limiteur de la route publique fait le reste.
 *
 * Ici, rien que du hasard et une règle d'unicité testable sans base : qui appelle fournit la
 * vérification d'existence (la contrainte UNIQUE reste le juge final).
 */

/** Tire un code sous sa forme imprimée, par exemple « XK7M-2PLQ-9R4C ». */
export const tirerCode = () => {
    const caracteres = Array.from({ length: CODE_CARACTERES }, () => ALPHABET_CODE[randomInt(ALPHABET_CODE.length)]);
    const groupes = [];
    for (let debut = 0; debut < caracteres.length; debut += CODE_GROUPE) groupes.push(caracteres.slice(debut, debut + CODE_GROUPE).join(""));
    return groupes.join("-");
};

/**
 * Tire un code que la base ne connaît pas encore ; rend null si tous les essais sont pris.
 * `existe(code)` rend vrai quand le code est déjà attribué.
 */
export const tirerCodeLibre = async ({ existe, tirer = tirerCode, essais = 5 } = {}) => {
    for (let essai = 0; essai < essais; essai += 1) {
        const code = tirer();
        if (!(await existe(code))) return code;
    }
    return null;
};
