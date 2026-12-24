// Rôle : retirer les balises et la ponctuation finale d'un texte saisi, en temps linéaire.

/**
 * Marge entre la longueur reçue et la longueur utile d'un champ : un texte collé garde ses
 * balises jusqu'au nettoyage, et peut donc être plus long que le maximum du champ.
 */
export const MARGE_BALISES = 4;

/**
 * Texte sans balise. `[^<>]` arrête chaque recherche au chevron suivant : une balise mal fermée
 * (« <a<b>y ») garde son premier chevron (« <ay »), et le résultat reste du texte brut.
 */
export const sansBalises = (texte) => String(texte ?? "").replace(/<[^<>]*>/g, "");

/** Vrai si le texte reçu dépasse la marge du champ : le refuser avant de le nettoyer. */
export const tropLongPourNettoyer = (texte, max) => String(texte ?? "").length > MARGE_BALISES * max;

/** Texte reçu coupé à la marge du champ, pour les champs qui tronquent au lieu de refuser. */
export const avantNettoyage = (texte, max) => String(texte ?? "").slice(0, MARGE_BALISES * max);

const PONCTUATION_FINALE = new Set([".", ";", ":", "!", "?"]);

/** Texte sans la ponctuation finale (« . ; : ! ? », répétée ou non), lu depuis la fin. */
export const sansPonctuationFinale = (texte) => {
    let fin = texte.length;
    while (fin > 0 && PONCTUATION_FINALE.has(texte[fin - 1])) fin -= 1;
    return texte.slice(0, fin);
};
