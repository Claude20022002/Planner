/**
 * Lecture stricte d'un identifiant pris dans l'adresse d'une requête (:id, :id_user, :id_enseignant).
 * Seule l'écriture décimale ordinaire est admise : des chiffres, sans zéro en tête, de 1 au plus
 * grand entier d'une colonne INT. Le texte contrôlé est ainsi exactement celui que lira la requête
 * SQL, et les contrôleurs n'ont rien à convertir.
 */
const ENTIER_MAX = 2147483647;

/** L'identifiant en nombre, ou null s'il n'est pas écrit normalement. */
export const lireIdentifiant = (valeur) => {
    const texte = String(valeur ?? "");
    if (!/^[1-9]\d{0,9}$/.test(texte)) return null;
    const id = Number(texte);
    return id <= ENTIER_MAX ? id : null;
};

/** Réponse commune à un identifiant illisible : 400. */
export const identifiantInvalide = (res) =>
    res.status(400).json({ message: "Identifiant invalide", error: "L'identifiant de l'adresse doit être un nombre entier positif", code: "IDENTIFIANT_INVALIDE" });
