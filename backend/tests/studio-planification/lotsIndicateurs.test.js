// Rôle : vérifier le prorata des heures prévues sur des dates calendaires inclusives, et la borne de la période.
import { periodeTropLongue, prorataHeuresPrevues } from "../../services/planning/studio/indicateurs.js";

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

// Borne de la période lue par GET /indicateurs (relecture de sécurité du 24 déc.) : 400 jours, bornes comprises
test.each([
    ["2028-01-01", "2029-02-03", false],
    ["2028-01-01", "2029-02-04", true],
    ["2028-02-29", "2028-02-29", false],
])("période du %s au %s trop longue : %s", (debut, fin, attendu) => {
    expect(periodeTropLongue({ debut, fin })).toBe(attendu);
});
