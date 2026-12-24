// Rôle : vérifier le prorata des heures prévues sur des dates calendaires inclusives.
import { prorataHeuresPrevues } from "../../services/planning/studio/indicateurs.js";

const periode = { date_debut: "2028-02-25", date_fin: "2028-03-05" };

test.each([
    ["2028-02-01", "2028-04-01", 30],
    ["2028-02-29", "2028-02-29", 3],
    ["2028-02-01", "2028-02-25", 3],
    ["2028-03-04", "2028-03-08", 6],
    ["2028-03-06", "2028-03-10", 0],
])("prorata du %s au %s", (debut, fin, heures) => {
    expect(prorataHeuresPrevues(30, periode, { debut, fin })).toBe(heures);
});
