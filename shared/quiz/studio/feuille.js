/**
 * Feuille d'un quiz sans les réponses (EP-18, M-2a).
 * L'enseignant l'imprime pour un élève sans appareil. La correction ne sort pas.
 * L'ordre est celui de l'écran : vue étudiant après un tirage, pas l'inverse de la solution.
 */
import { tirerOrdre, vueEtudiant } from "./vueEtudiant.js";

const textes = (liste) => (Array.isArray(liste) ? liste : []).map((e) => (typeof e === "string" ? e : e?.texte)).filter((t) => typeof t === "string" && t !== "");

/**
 * Mise en forme papier de ce que l'élève voit. Le mélange vient de `tirerOrdre` :
 * `aleatoire` rend un nombre dans [0, 1[ (remplaçable dans les tests).
 * @param {object} question
 * @param {() => number} [aleatoire]
 * @returns {object}
 */
export const contenuFeuille = (question, aleatoire = Math.random) => {
    const vue = vueEtudiant(question, tirerOrdre(question, {}, aleatoire));
    const base = {
        enonce: vue.enonce ?? "",
        points: vue.points ?? 0,
        ...(vue.id_media != null ? { media: true } : {}),
    };
    switch (vue.type) {
        case "choix_unique":
            return { ...base, choix: textes(vue.options) };
        case "choix_multiple": {
            const feuille = { ...base, choix: textes(vue.options) };
            if (vue.nombre_attendu) feuille.nombre = vue.nombre_attendu;
            return feuille;
        }
        case "vrai_faux":
            return { ...base, choix: ["vrai", "faux"] };
        case "reponse_courte":
        case "reponse_libre":
            return { ...base, ligne: true };
        case "numerique":
            return { ...base, ligne: true, unite: vue.unite || null };
        case "texte_trous":
            return {
                ...base,
                texte: String(vue.texte ?? "").replace(/\{\{\d{1,2}\}\}/g, "________"),
                listes: (Array.isArray(vue.trous) ? vue.trous : [])
                    .filter((t) => Array.isArray(t?.options) && t.options.length)
                    .map((t) => ({ id: String(t.id), options: t.options.map(String) })),
            };
        case "association":
            return { ...base, gauches: textes(vue.gauches), droites: textes(vue.droites) };
        case "ordre":
            return { ...base, elements: textes(vue.elements) };
        case "zone_image":
            return { ...base, image: true };
        default:
            return { ...base, ligne: true };
    }
};
