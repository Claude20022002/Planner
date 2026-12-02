// Sélectionne le calendrier national et contrôle sa plage avant toute génération.
import { evenementsCalendrierFrance } from "./feriesFrance.js";
import { evenementsCalendrierMaroc } from "./feriesMaroc.js";

const CALENDRIERS = new Map([
    ["FR", evenementsCalendrierFrance],
    ["MA", evenementsCalendrierMarocAvecCouverture],
]);

function evenementsCalendrierMarocAvecCouverture(dateDebut, dateFin) {
    // Les tables de fêtes lunaires et de Ramadan couvrent ces trois années civiles.
    if (dateDebut < "2026-01-01" || dateFin > "2028-12-31") {
        throw new RangeError("Jours fériés du Maroc disponibles de 2026 à 2028.");
    }
    return evenementsCalendrierMaroc(dateDebut, dateFin);
}

/** Indique si le code pays peut être enregistré pour les jours fériés. */
export function paysFeriesPrisEnCharge(pays) {
    return CALENDRIERS.has(pays);
}

/** Produit les événements du pays pour les bornes civiles ISO données. */
export function evenementsCalendrierPays(pays, dateDebut, dateFin) {
    const generer = CALENDRIERS.get(pays);
    if (!generer) {
        throw new RangeError("Pays des jours fériés non pris en charge.");
    }
    return generer(dateDebut, dateFin);
}
