// Vérifie les seuils, les crédits, les tentatives figées et les dates du format unités.
import { calculerSemestreUnites } from "../../services/evaluations/calculUnites.js";
import { lireDecimal } from "../../services/evaluations/decimaux.js";
import { figerEpreuve } from "../../services/evaluations/epreuvesPubliees.js";
import { validerMaquette } from "../../services/evaluations/maquettes.js";

const regles = {
    echelle: 20, seuil_module: 10, seuil_unite: 10,
    compensation: { active: true, seuil: 10, plancher: 8, exclusions: [] },
};
const unites = [
    { id_unite: 1, libelle: "Méthodes", coefficient: 2, credits: 6 },
    { id_unite: 2, libelle: "Pratique", coefficient: 1, credits: 4 },
];
const epreuve = (valeur, bareme = 20) => ({
    coefficient: 1, bareme, premiere: { etat: "note", valeur },
});
const matieres = (expression = 13) => [
    { id_module: 1, id_unite: 1, coefficient: 2, credits: 0, epreuves: [epreuve(8)] },
    { id_module: 2, id_unite: 1, coefficient: 1, credits: 0, epreuves: [epreuve(expression)] },
    { id_module: 3, id_unite: 2, coefficient: 1, credits: 0, epreuves: [epreuve(7, 10)] },
];

test("les unités pondèrent le semestre et acquièrent leurs crédits en bloc après plafonnement", () => {
    const modules = matieres();
    Object.assign(modules[0].epreuves[0], {
        rattrapage: { etat: "note", valeur: 12 }, regle_rattrapage: { type: "plafond", plafond: 10 },
    });
    const premier = calculerSemestreUnites(modules, unites, regles);
    expect(premier).toMatchObject({
        moyenne_semestre: "12.00", credits_acquis: "10",
        lignes_unites: [{ moyenne: "11.00", credits_acquis: "6" }, { moyenne: "14.00", credits_acquis: "4" }],
    });
    expect(premier.lignes_modules.map(({ credits_acquis }) => credits_acquis)).toEqual(["0", "0", "0"]);
    modules[1].epreuves = [epreuve(7)];
    expect(calculerSemestreUnites(modules, unites, regles)).toMatchObject({
        moyenne_semestre: "10.67", credits_acquis: "4",
        lignes_unites: [{ moyenne: "9.00", etat: "non_valide" }, { etat: "valide" }],
    });
});

test("la compensation reste dans l'unité et respecte exclusions, plancher et activation", () => {
    expect(calculerSemestreUnites(matieres(), unites, regles).lignes_unites[0]).toMatchObject({
        moyenne: "9.67", credits_acquis: "0",
    });
    const resultat = calculerSemestreUnites(matieres(16), unites, regles, { avecAlertes: true });
    expect(resultat.lignes_unites[0]).toMatchObject({ moyenne: "10.67", credits_acquis: "6" });
    expect(resultat.lignes_modules[0].motif).toBe("compensation");
    expect(resultat.alertes_seuil).toContainEqual({ portee: "plancher", id_unite: 1, id_module: 1, seuil: 8, cote: "dessus" });
    for (const configuration of [{ exclusions: [1] }, { plancher: "8.01" }, { active: false }]) {
        const avecRestriction = { ...regles, compensation: { ...regles.compensation, ...configuration } };
        expect(calculerSemestreUnites(matieres(16), unites, avecRestriction).lignes_unites[0]).toMatchObject({
            moyenne: "10.67", etat: "non_valide", credits_acquis: "0",
        });
    }
});

test("seules les matières suivies comptent et une absence obligatoire rend l'unité incomplète", () => {
    const [, expression, atelier] = matieres();
    expression.epreuves.push({ coefficient: 1, bareme: 20, obligatoire: false });
    const resultat = calculerSemestreUnites([expression], unites, regles);
    expect(resultat.lignes_unites).toMatchObject([{ id_unite: 1, moyenne: "13.00" }]);
    expression.epreuves[0].premiere = { etat: "absent" };
    expect(calculerSemestreUnites([expression, atelier], unites, regles)).toMatchObject({
        etat: "incomplet", moyenne_semestre: null, credits_acquis: "4",
    });
    expression.epreuves[0] = epreuve(0);
    expect(calculerSemestreUnites([expression], unites, regles)).toMatchObject({ etat: "complet", moyenne_semestre: "0.00" });
});

test("les alertes et l'état de l'unité comparent le seuil avant l'arrondi", () => {
    const [analyse] = matieres();
    analyse.epreuves = [epreuve("9.9999")];
    const resultat = calculerSemestreUnites([analyse], unites, regles, { avecAlertes: true });
    expect(resultat.lignes_unites[0]).toMatchObject({ moyenne: "10.00", etat: "non_valide" });
    expect(resultat.alertes_seuil).toContainEqual({ portee: "unite", id_unite: 1, seuil: 10, cote: "dessous" });
});

test("l'instantané sépare absence, zéro, brut et plafond ramené au barème de l'épreuve", () => {
    const [matiere] = matieres();
    const modele = {
        ...epreuve(0, 10), id_epreuve: 4, libelle: "Épreuve fictive", libelle_type: "Projet",
        date_epreuve: "2031-10-20", regle_rattrapage: { type: "plafond", plafond: 10 },
    };
    const rattrapage = { etat: "note", valeur: "7" };
    const publier = (premiere, seconde) => figerEpreuve(modele, matiere, unites[0],
        { premiere, rattrapage: seconde }, lireDecimal(20));
    expect(publier(modele.premiere, rattrapage)).toMatchObject([
        { tentative: 1, date: "2031-10-20", note: 0 },
        { tentative: 2, date: null, note: "7", note_retenue: "5.000000" },
    ]);
    expect(publier({ etat: "absent", motif_absence: "privé" }, { etat: "a_saisir" })).toMatchObject([
        { etat: "absent", note: null },
    ]);
    expect(publier({ etat: "absent", motif_absence: "privé" })[0]).not.toHaveProperty("motif_absence");
});

function maquette(date, rattrapage) {
    return {
        mode_unites: true, echelle: 20, regles,
        unites: [{ ref_unite: 1, libelle: "Méthodes", coefficient: 1, credits: 6 }],
        modules: [{
            id_cours: 1, ref_unite: 1, coefficient: 1,
            epreuves: [{
                libelle: "Examen", bareme: 20, coefficient: 1, id_type_epreuve: 1,
                date_epreuve: date, date_rattrapage: rattrapage, regle_rattrapage: { type: "remplacement" },
            }],
        }],
    };
}

test.each(["2031-02-29", "2031-01-01T00:00:00Z", undefined])("refuse la date civile %s", (date) => {
    expect(() => validerMaquette(maquette(date))).toThrow(/Date civile/);
});

test("autorise des dates égales et exige une matière par unité et un type par épreuve", () => {
    const demande = maquette("2032-02-29", "2032-02-29");
    expect(validerMaquette(demande).modules[0].epreuves[0].date_rattrapage).toBe("2032-02-29");
    expect(() => validerMaquette(maquette("2032-02-29", "2032-02-28"))).toThrow(/rattrapage incohérente/);
    expect(() => validerMaquette({ ...demande, unites: [] })).toThrow(/unité/);
    delete demande.modules[0].epreuves[0].id_type_epreuve;
    expect(() => validerMaquette(demande)).toThrow(/Identifiant/);
});
