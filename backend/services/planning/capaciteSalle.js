/** Capacité admissible d'une salle de cours et dépassement de sa capacité nominale (MOT-14). */

/** Lit les deux barèmes MP-1 seulement si la marge est activée. Sans `active`, lit le booléen daté. */
export const lireMargeSalle = async ({ active, date, transaction } = {}) => {
    if (active === undefined) {
        const { lireALEcole } = await import("../moteur/valeurs/valeursDeLEcole.js");
        const cle = "SAL.CAPACITE.MARGE_ACTIVE";
        const { resultats } = await lireALEcole([cle], { date, transaction });
        active = resultats.get(cle)?.valeur === true;
    }
    if (!active) return { active: false };
    const { lireALEcole } = await import("../moteur/valeurs/valeursDeLEcole.js");
    const pct = "SAL.CAPACITE.MARGE_PCT";
    const places = "SAL.CAPACITE.MARGE_PLACES";
    const { resultats } = await lireALEcole([pct, places], { date, transaction });
    return { active, margePct: resultats.get(pct).valeur, margePlaces: resultats.get(places).valeur };
};

/**
 * La marge est inactive dans le produit jusqu'à son activation explicite. Les barèmes
 * d'établissement sont indexés par type. Une entrée « null » en places laisse agir le pourcentage seul.
 */
export const evaluerCapaciteSalle = (salle, effectif = 0, { active = false, margePct = {}, margePlaces = {} } = {}) => {
    const { capacite, type_salle, marge_places, capacite_max } = salle;
    let marge = 0;
    if (active) {
        const relative = Math.floor(capacite * (margePct?.[type_salle] ?? 0) / 100);
        const places = Object.hasOwn(margePlaces ?? {}, type_salle) ? margePlaces[type_salle] : 0;
        marge = marge_places ?? (places === null ? relative : Math.min(relative, places));
    }
    const limite = Math.min(capacite + marge, capacite_max ?? Infinity);
    const exces = Math.max(0, effectif - capacite);
    return { limite, admis: effectif <= limite, exces, exces_pct: Math.floor(100 * exces / Math.max(1, capacite)) };
};

/** Tolerance et plafond dur pour Timefold ; tolerance nulle tant que la marge est inactive. */
export const bornesSalle = (salle, { active = false, margePct = {}, margePlaces = {} } = {}) => {
    const hard_cap = salle.capacite_max ?? null;
    if (!active) return { tolerance: null, hard_cap };
    if (salle.marge_places != null) return { tolerance: { relative_pct: null, places: salle.marge_places }, hard_cap };
    const duType = margePlaces ?? {};
    const places = Object.hasOwn(duType, salle.type_salle) ? duType[salle.type_salle] : 0;
    return { tolerance: { relative_pct: margePct?.[salle.type_salle] ?? 0, places }, hard_cap };
};
