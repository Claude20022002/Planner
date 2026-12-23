// Produit les événements des onze jours fériés nationaux du calendrier français.
// Article L3133-1 du Code du travail. Les dates mobiles sont vérifiées par année.
const FERIES_FIXES = [
    ["01-01", "Jour de l'An"],
    ["05-01", "Fête du Travail"],
    ["05-08", "Victoire de 1945"],
    ["07-14", "Fête nationale"],
    ["08-15", "Assomption"],
    ["11-01", "Toussaint"],
    ["11-11", "Armistice de 1918"],
    ["12-25", "Noël"],
];

const TITRES_FERIES_MOBILES = ["Lundi de Pâques", "Ascension", "Lundi de Pentecôte"];
const DATES_FERIES_MOBILES = new Map([
    [2026, ["2026-04-06", "2026-05-14", "2026-05-25"]],
    [2027, ["2027-03-29", "2027-05-06", "2027-05-17"]],
    [2028, ["2028-04-17", "2028-05-25", "2028-06-05"]],
]);

/** Retourne les fériés inclus entre deux dates civiles ISO, ou refuse une année non couverte. */
export function evenementsCalendrierFrance(dateDebut, dateFin) {
    const anneeDebut = Number(dateDebut.slice(0, 4));
    const anneeFin = Number(dateFin.slice(0, 4));
    const feries = [];

    for (let annee = anneeDebut; annee <= anneeFin; annee += 1) {
        const datesMobiles = DATES_FERIES_MOBILES.get(annee);
        if (!datesMobiles) {
            throw new RangeError(`Jours fériés de France indisponibles pour ${annee}.`);
        }

        feries.push(
            ...FERIES_FIXES.map(([jour, titre]) => [`${annee}-${jour}`, titre]),
            ...datesMobiles.map((date, indice) => [date, TITRES_FERIES_MOBILES[indice]]),
        );
    }

    return feries
        .filter(([date]) => date >= dateDebut && date <= dateFin)
        .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))
        .map(([date, titre]) => ({
            titre,
            date_debut: date,
            date_fin: date,
            type_evenement: "ferie",
            bloque_affectations: true,
            date_confirmee: true,
            portee: "etablissement",
        }));
}
