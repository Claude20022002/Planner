/** Bornes des barèmes de marge et confirmation d'activation (MOT-14). Fonctions pures, plus la lecture de l'état déjà en vigueur. */
import { TYPES_SALLE } from "../../../config/referentiel.js";

export const CLE_ACTIVE = "SAL.CAPACITE.MARGE_ACTIVE";
export const CLE_PCT = "SAL.CAPACITE.MARGE_PCT";
export const CLE_PLACES = "SAL.CAPACITE.MARGE_PLACES";

const erreur = (cle, code, message) => ({ cle, code, message });

const bornes = (l, { pourcentage }) => {
    const v = l.valeur;
    if (v === null || typeof v !== "object" || Array.isArray(v)) return [erreur(l.cle, "type_invalide", "Le barème est une valeur par type de salle.")];
    const violations = [];
    for (const [type, nombre] of Object.entries(v)) {
        if (!TYPES_SALLE.includes(type)) {
            violations.push(erreur(l.cle, "type_inconnu", `« ${type} » n'est pas un type de salle. Retirez cette ligne du barème.`));
            continue;
        }
        if (nombre === null) {
            if (pourcentage) violations.push(erreur(l.cle, "null_interdit", "Le pourcentage est un entier de 0 à 100. Il ne peut pas être vide."));
            continue;
        }
        const hors = !Number.isInteger(nombre) || nombre < 0 || (pourcentage && nombre > 100);
        if (hors) violations.push(erreur(l.cle, "hors_bornes", pourcentage ? "Le pourcentage est un entier de 0 à 100." : "Les places sont un entier positif ou nul, ou vides."));
    }
    return violations;
};

/** Refuse une carte illégale, et l'activation sans la case quand on passe de inactif à actif. */
export const controlerCartesMarge = (lignes, { confirmation = false, actifAvant = false } = {}) => {
    const violations = [];
    for (const l of lignes) {
        if (l.retiree) continue;
        if (l.cle === CLE_PCT) violations.push(...bornes(l, { pourcentage: true }));
        if (l.cle === CLE_PLACES) violations.push(...bornes(l, { pourcentage: false }));
        if (l.cle === CLE_ACTIVE && l.valeur === true && actifAvant !== true && confirmation !== true) {
            violations.push(erreur(l.cle, "confirmation_requise", "Cochez la confirmation : le nombre de places de chaque salle est celui du cours, et non une limite de sécurité."));
        }
    }
    return violations;
};

/** Même contrôle, en lisant si la marge est déjà active à la date d'effet. */
export const controlerMargeALaDate = async (lignes, { confirmation = false, date, transaction } = {}) => {
    const { lireALEcole } = await import("./valeursDeLEcole.js");
    const { resultats } = await lireALEcole([CLE_ACTIVE], { date, transaction });
    return controlerCartesMarge(lignes, { confirmation, actifAvant: resultats.get(CLE_ACTIVE)?.valeur === true });
};
