// Vérifie les résultats exacts du moteur VSC-08 à partir de notes fictives.
import { calculerSemestre } from "../../services/evaluations/calcul.js";

const regles = { echelle: "20", seuil_module: "10" };
const compensation = { active: true, seuil: "10", plancher: "8", exclusions: [] };
const note = (valeur) => ({ etat: "note", valeur });
const epreuve = (valeur, options = {}) => ({ bareme: "20", coefficient: "1", premiere: note(valeur), ...options });
const moduleNote = (id_module, valeur, options = {}) => ({
    id_module, coefficient: "1", credits: "3", epreuves: [epreuve(valeur)], ...options,
});
const calculer = (modules, options = {}) => calculerSemestre(modules, { ...regles, ...options });

describe("Échelle commune et moyennes pondérées", () => {
    test("normalise deux barèmes, pondère les épreuves puis les modules et compte les crédits acquis", () => {
        const moduleA = moduleNote(1, null, {
            coefficient: "2",
            credits: "3.50",
            epreuves: [epreuve("15", { bareme: "30" }), epreuve("90", { bareme: "100", coefficient: "3" })],
        });
        expect(calculer([moduleA, moduleNote(2, "8")])).toEqual({
            etat: "complet",
            lignes_modules: [
                { id_module: 1, etat: "valide", moyenne: "16.00", credits_acquis: "3.5", motif: "seuil" },
                { id_module: 2, etat: "non_valide", moyenne: "8.00", credits_acquis: "0", motif: "sous_seuil" },
            ],
            moyenne_semestre: "13.33",
            credits_acquis: "3.5",
        });
    });

    test("garde un zéro noté dans le dénominateur", () => {
        const module = moduleNote(1, null, { epreuves: [epreuve(0), epreuve("20")] });
        expect(calculer([module]).lignes_modules[0]).toMatchObject({ moyenne: "10.00", motif: "seuil" });
    });

    test("calcule sur une échelle configurée et relève un demi-centième exact", () => {
        const epreuves = [epreuve("10.01", { bareme: "20" })];
        const module = moduleNote(1, null, { epreuves });
        expect(calculer([module], { echelle: "10", seuil_module: "5" }).moyenne_semestre).toBe("5.01");
    });

    test.each([
        ["9.999", "10.00", "sous_seuil"],
        ["10.000", "10.00", "seuil"],
        ["10.005", "10.01", "seuil"],
    ])("compare %s au seuil avant arrondi", (valeur, moyenne, motif) => {
        expect(calculer([moduleNote(1, valeur)]).lignes_modules[0]).toMatchObject({ moyenne, motif });
    });

    test("évite l'arrondi intermédiaire même à un demi-centième du semestre", () => {
        const resultat = calculer([moduleNote(1, "9.9949"), moduleNote(2, "9.9950")]);
        expect(resultat.lignes_modules.map(({ moyenne }) => moyenne)).toEqual(["9.99", "10.00"]);
        expect(resultat.moyenne_semestre).toBe("9.99");
    });

    test("ne perd pas la précision des tiers à la limite d'un seuil", () => {
        const resultat = calculer([
            moduleNote(1, null, { epreuves: [epreuve("1", { bareme: "3" }), epreuve("2", { bareme: "3" })] }),
        ]);
        expect(resultat.lignes_modules[0]).toMatchObject({ moyenne: "10.00", motif: "seuil" });
    });
});

describe("États incomplets", () => {
    test.each(["a_saisir", "absent"])("distingue une épreuve obligatoire %s d'une note nulle", (etat) => {
        const module = moduleNote(1, null, { epreuves: [epreuve(null, { premiere: { etat } }), epreuve(20)] });
        expect(calculer([module])).toMatchObject({
            etat: "incomplet", moyenne_semestre: null, credits_acquis: "0",
            lignes_modules: [{ etat: "incomplet", moyenne: null, motif: etat }],
        });
    });

    test("écarte une épreuve facultative absente et signale un module sans épreuve comptée", () => {
        const facultative = epreuve(null, { obligatoire: false, premiere: { etat: "absent" } });
        expect(calculer([moduleNote(1, null, { epreuves: [facultative, epreuve("15")] })]).moyenne_semestre).toBe("15.00");
        expect(calculer([moduleNote(1, null, { epreuves: [facultative] })])).toMatchObject({
            etat: "incomplet", moyenne_semestre: null, lignes_modules: [{ motif: "sans_epreuve_comptee" }],
        });
        expect(calculer([])).toEqual({ etat: "incomplet", moyenne_semestre: null, credits_acquis: "0", lignes_modules: [] });
    });

    test.each([undefined, "0", "-1", "invalide"])("signale le poids %s d'une épreuve ou d'un module", (coefficient) => {
        const epreuves = [epreuve("12", { coefficient })];
        for (const module of [moduleNote(1, "12", { epreuves }), moduleNote(1, "12", { coefficient })]) {
            expect(calculer([module]).lignes_modules[0]).toMatchObject({ etat: "incomplet", motif: "poids_invalide" });
        }
    });

    test.each([
        [epreuve("12", { bareme: "0" }), "bareme_invalide"],
        [epreuve("21"), "note_invalide"],
        [epreuve(null), "note_invalide"],
        [epreuve(null, { premiere: { etat: "absent", valeur: "0" } }), "note_invalide"],
    ])("refuse une note ou un barème incohérent", (epreuveInvalide, motif) => {
        expect(calculer([moduleNote(1, null, { epreuves: [epreuveInvalide] })]).lignes_modules[0].motif).toBe(motif);
    });
});

describe("Compensation et crédits", () => {
    test("exige l'activation et une configuration complète de la compensation", () => {
        const modules = [moduleNote(1, "8"), moduleNote(2, "12")];
        for (const options of [{}, { compensation: { ...compensation, active: false } }]) {
            expect(calculer(modules, options).lignes_modules[0].motif).toBe("sous_seuil");
        }
        expect(() => calculer(modules, { compensation: { active: true } })).toThrow(RangeError);
        expect(calculer(modules, { compensation })).toMatchObject({
            lignes_modules: [{ motif: "compensation" }, { motif: "seuil" }], credits_acquis: "6",
        });
    });

    test("compare le seuil de compensation avant arrondi", () => {
        const resultat = calculer([moduleNote(1, "8"), moduleNote(2, "11.999")], { compensation });
        expect(resultat).toMatchObject({ moyenne_semestre: "10.00", credits_acquis: "3" });
        expect(resultat.lignes_modules[0].motif).toBe("sous_seuil");
    });

    test("respecte le plancher sur le périmètre en ignorant les modules exclus", () => {
        const modules = [moduleNote(1, "7.999"), moduleNote(2, "8"), moduleNote(3, "12")];
        expect(calculer(modules, { compensation }).lignes_modules[1].motif).toBe("sous_seuil");
        const resultat = calculer(modules, { compensation: { ...compensation, exclusions: [1] } });
        expect(resultat.lignes_modules.map(({ motif }) => motif)).toEqual(["sous_seuil", "compensation", "seuil"]);
        expect(resultat.moyenne_semestre).toBe("9.33");
    });

    test("écarte la contribution d'un module exclu au seuil de compensation", () => {
        const modules = [moduleNote(1, "8"), moduleNote(2, "20")];
        const resultat = calculer(modules, { compensation: { ...compensation, exclusions: [2] } });
        expect(resultat.lignes_modules.map(({ motif }) => motif)).toEqual(["sous_seuil", "seuil"]);
        expect(resultat.moyenne_semestre).toBe("14.00");
    });

    test("suspend la compensation d'un semestre incomplet", () => {
        const modules = [moduleNote(1, "8"), moduleNote(2, "12"), moduleNote(3, null, { epreuves: [] })];
        expect(calculer(modules, { compensation })).toMatchObject({
            etat: "incomplet", moyenne_semestre: null, credits_acquis: "3",
            lignes_modules: [{ motif: "sous_seuil" }, { motif: "seuil" }, { etat: "incomplet" }],
        });
    });

    test("compte une fois un module mutualisé pour les crédits et la moyenne", () => {
        const module = moduleNote(1, "8", { credits: "2.125" });
        const resultat = calculer([module, { ...module, id_module: "1" }, moduleNote(2, "12")], { compensation });
        expect(resultat).toMatchObject({ moyenne_semestre: "10.00", credits_acquis: "5.125" });
        expect(resultat.lignes_modules).toHaveLength(2);
    });

    test("signale deux résultats contradictoires pour un module", () => {
        const resultat = calculer([moduleNote(1, "12"), moduleNote(1, "13")]);
        expect(resultat).toMatchObject({
            etat: "incomplet", credits_acquis: "0", lignes_modules: [{ motif: "module_contradictoire" }],
        });
    });
});

describe("Rattrapage et révision figée", () => {
    test.each([
        [{ type: "remplacement" }, "60", "10", "2.00"],
        [{ type: "meilleure_note" }, "60", "10", "12.00"],
        [{ type: "meilleure_note" }, "40", "70", "14.00"],
        [{ type: "plafond", plafond: "10" }, "40", "70", "10.00"],
        [{ type: "plafond", plafond: "10" }, "40", "45", "9.00"],
    ])("applique $type sur l'échelle commune", (regle_rattrapage, premiere, seconde, moyenne) => {
        const epreuves = [epreuve(premiere, { bareme: "100", rattrapage: note(seconde), regle_rattrapage })];
        expect(calculer([moduleNote(1, null, { epreuves })]).moyenne_semestre).toBe(moyenne);
    });

    test.each([
        [{ type: "remplacement" }, "12.00"],
        [{ type: "meilleure_note" }, "12.00"],
        [{ type: "plafond", plafond: "10" }, "10.00"],
    ])("résout une première tentative absente avec $type", (regle_rattrapage, moyenne) => {
        const epreuves = [epreuve(null, { premiere: { etat: "absent" }, rattrapage: note("12"), regle_rattrapage })];
        expect(calculer([moduleNote(1, null, { epreuves })]).moyenne_semestre).toBe(moyenne);
    });

    test.each([
        [{ etat: "absent" }, { type: "remplacement" }, "absent"],
        [{ etat: "a_saisir" }, { type: "meilleure_note" }, "a_saisir"],
        [note("12"), undefined, "rattrapage_invalide"],
        [note("12"), { type: "plafond", plafond: "25" }, "rattrapage_invalide"],
    ])("laisse incomplet un rattrapage non résolu ou mal configuré", (rattrapage, regle_rattrapage, motif) => {
        const epreuves = [epreuve("13", { rattrapage, regle_rattrapage })];
        expect(calculer([moduleNote(1, null, { epreuves })]).lignes_modules[0].motif).toBe(motif);
    });

    test("signale une absence au rattrapage ouvert d'une épreuve facultative déjà notée", () => {
        const epreuves = [epreuve("13", {
            obligatoire: false, rattrapage: { etat: "absent" }, regle_rattrapage: { type: "remplacement" },
        })];
        expect(calculer([moduleNote(1, null, { epreuves })]).lignes_modules[0].motif).toBe("absent");
    });

    test("produit un instantané sérialisable indépendant des règles et crédits modifiés ensuite", () => {
        const modules = [moduleNote(1, "10.005")];
        const configuration = { ...regles };
        const instantane = calculerSemestre(modules, configuration);
        const revisionFigee = structuredClone({ modules, configuration });
        const serialise = JSON.stringify(instantane);
        configuration.seuil_module = "11";
        modules[0].credits = "9";
        expect(calculerSemestre(modules, configuration).lignes_modules[0].motif).toBe("sous_seuil");
        expect(JSON.stringify(instantane)).toBe(serialise);
        expect(calculerSemestre(revisionFigee.modules, revisionFigee.configuration)).toEqual(instantane);
    });
});
