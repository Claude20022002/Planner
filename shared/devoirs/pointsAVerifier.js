/**
 * Points à vérifier par l'étudiant avant l'envoi de sa copie (COU-17) : cinq textes courts au plus.
 * Une seule définition pour le serveur, le site et le téléphone.
 */
export const POINTS_MAX = 5;
export const POINT_LONGUEUR_MAX = 120;

// Contrôle et moitié d'émoji coupée par la limite de longueur : le serveur les refuse
const permis = (caractere) => {
    const n = caractere.codePointAt(0);
    return n > 0x1f && !(n >= 0x7f && n <= 0x9f) && !(n >= 0xd800 && n <= 0xdfff);
};

/** Points d'un formulaire, prêts à partir : une seule ligne chacun, sans ligne vide. Le serveur contrôle tout de nouveau. */
export const pointsSaisis = (lignes) =>
    lignes.map((ligne) => Array.from(ligne.replace(/\s+/g, " ")).filter(permis).join("").trim()).filter(Boolean);

/** Points rendus par le serveur, toujours une liste : vide sans point, ou avec un serveur plus ancien. */
export const pointsLus = (points) =>
    (Array.isArray(points) ? points.filter((p) => typeof p === "string" && p.trim()).slice(0, POINTS_MAX) : []);
