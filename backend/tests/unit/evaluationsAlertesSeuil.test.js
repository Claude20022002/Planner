// Vérifie les alertes exactes, les limites inclusives et le périmètre de compensation.
import { calculerSemestre } from "../../services/evaluations/calcul.js";

const moduleNote = (id_module, valeur, bareme = 20) => ({
    id_module, coefficient: 1, credits: 3,
    epreuves: [{
        coefficient: 1, bareme, obligatoire: true,
        premiere: valeur == null ? { etat: "absent" } : { etat: "note", valeur },
    }],
});
const alertes = (modules, regles = { echelle: 20, seuil_module: 10 }) =>
    calculerSemestre(modules, regles, { avecAlertes: true }).alertes_seuil;

test.each([
    ["9.7499", []],
    ["9.75", ["dessous"]],
    ["9.9999", ["dessous"]],
    ["10", ["dessus"]],
    ["10.25", ["dessus"]],
    ["10.2501", []],
])("compare exactement %s avec le seuil et la marge", (valeur, cotes) => {
    expect(alertes([moduleNote(1, valeur)])).toEqual(cotes.map((cote) => ({ portee: "module", id_module: 1, seuil: 10, cote })));
});

test("ajuste la marge à l'échelle et écarte les dossiers incomplets", () => {
    const regles = { echelle: 100, seuil_module: "50" };
    expect(alertes([moduleNote(1, "48.75", 100)], regles)).toEqual([{ portee: "module", id_module: 1, seuil: "50", cote: "dessous" }]);
    expect(alertes([moduleNote(1, "48.7499", 100)], regles)).toEqual([]);
    expect(alertes([moduleNote(1, 10), moduleNote(2, null)])).toEqual([]);
});

test("compare la compensation sur son périmètre et signale le plancher de chaque module concerné", () => {
    const modules = [moduleNote(1, "7.9"), moduleNote(2, "12.1"), moduleNote(3, "7.9")];
    const compensation = { active: true, seuil: "10", plancher: "8", exclusions: [3] };
    expect(alertes(modules, { echelle: 20, seuil_module: 10, compensation })).toEqual([
        { portee: "compensation", seuil: "10", cote: "dessus" },
        { portee: "plancher", id_module: 1, seuil: "8", cote: "dessous" },
    ]);
    expect(alertes(modules, { echelle: 20, seuil_module: 10, compensation: { ...compensation, active: false } })).toEqual([]);
    expect(calculerSemestre(modules, { echelle: 20, seuil_module: 10 })).not.toHaveProperty("alertes_seuil");
});
