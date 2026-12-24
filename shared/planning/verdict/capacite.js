/**
 * Capacité admissible d'une salle de cours et dépassement de sa capacité nominale (MOT-14).
 * Fonction pure, partagée par le serveur (`capaciteSalle.js` la réexporte) et le studio du navigateur.
 */

/**
 * La marge est inactive dans le produit jusqu'à son activation explicite. Les barèmes
 * d'établissement sont indexés par type. Une entrée « null » en places laisse agir le pourcentage seul.
 * @param {object} salle capacite, capacite_max, type_salle, marge_places
 * @param {number} effectif étudiants de la séance
 * @param {object} marge { active, margePct, margePlaces } (`lireMargeSalle` côté serveur)
 * @returns {{ limite: number, admis: boolean, exces: number, exces_pct: number }}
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
