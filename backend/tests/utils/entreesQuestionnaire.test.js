import { lireChangement, lireEnvoi, lireFiltre, lireFiltreARemplir, lireOuverture } from "../../services/studio/entreesQuestionnaire.js";

/** QJE-14c, § 4.2 : contrôle strict des entrées, sans base. Un cas par refus. */

const refusDe = (appel) => {
    try {
        appel();
        return null;
    } catch (erreur) {
        return [erreur.status, erreur.code];
    }
};
const INVALIDE = [400, "ENTREE_INVALIDE"];
const DATE = [400, "DATE_DE_FIN"];
const OUVERTURE = { titre: "Avis", id_groupe: 5, id_cours: 7, close_le: "2027-01-15", modification: true, prevenir: false };

describe("Ouvrir", () => {
    test("les champs attendus passent, tels quels ; l'absence reste une absence", () => {
        expect(lireOuverture(OUVERTURE)).toEqual(OUVERTURE);
        expect(lireOuverture({ ...OUVERTURE, essai: false })).toEqual(OUVERTURE);
        const vide = { titre: undefined, id_groupe: null, id_cours: null, close_le: undefined, modification: undefined, prevenir: undefined };
        for (const corps of [undefined, null, {}]) expect(lireOuverture(corps)).toEqual(vide);
    });

    test.each([
        ["champ en trop", { reglages: {} }], ["champ de la passation", { id_user: 9 }], ["champ en trop vide", { statut: undefined }],
        ["titre, objet", { titre: {} }], ["titre, liste", { titre: ["a"] }], ["titre, nombre", { titre: 12 }],
        ["classe, liste", { id_groupe: [5] }], ["classe, texte", { id_groupe: "5" }], ["classe, vrai", { id_groupe: true }], ["classe, zéro", { id_groupe: 0 }],
        ["classe, négatif", { id_groupe: -5 }], ["classe, décimal", { id_groupe: 5.5 }], ["classe, trop grand", { id_groupe: 2147483648 }],
        ["module, texte", { id_cours: "7" }], ["module, objet", { id_cours: { id: 7 } }],
        ["modification, texte", { modification: "oui" }], ["modification, un", { modification: 1 }], ["modification, null", { modification: null }],
        ["prevenir, texte", { prevenir: "false" }], ["essai, texte", { essai: "oui" }], ["essai, un", { essai: 1 }],
    ])("refusé : %s", (_nom, champ) => {
        expect(refusDe(() => lireOuverture({ ...OUVERTURE, ...champ }))).toEqual(INVALIDE);
    });

    test.each([["une liste", [OUVERTURE]], ["un texte", "id_groupe=5"], ["un nombre", 5]])("corps refusé : %s", (_nom, corps) => {
        expect(refusDe(() => lireOuverture(corps))).toEqual(INVALIDE);
    });
});

describe("Fermer, rouvrir, repousser", () => {
    test.each([[{ statut: "fermee" }], [{ statut: "ouverte", close_le: "2027-01-15" }], [{ close_le: "2027-01-15" }], [{}]])("accepté : %j", (corps) => {
        expect(lireChangement(corps)).toEqual({ statut: undefined, close_le: undefined, ...corps });
    });

    test.each([
        ["champ en trop", { statut: "ouverte", fermeture: "2027-01-15" }, INVALIDE], ["statut inconnu", { statut: "archivee" }, INVALIDE],
        ["statut, liste", { statut: ["fermee"] }, INVALIDE], ["statut, null", { statut: null }, INVALIDE],
        ["date, null", { close_le: null }, DATE], ["date, vide", { statut: "ouverte", close_le: "" }, DATE], ["date impossible", { close_le: "2027-02-30" }, DATE],
        ["date avec heure", { close_le: "2027-01-15T10:00:00Z" }, DATE], ["date, nombre", { close_le: 20270115 }, DATE],
        ["fermeture avec une date", { statut: "fermee", close_le: "2027-01-15" }, DATE],
    ])("refusé : %s", (_nom, corps, refus) => {
        expect(refusDe(() => lireChangement(corps))).toEqual(refus);
    });
});

test("envoi : les réponses, et rien d'autre", () => {
    expect(lireEnvoi({ reponses: { 1: "o1" } })).toEqual({ 1: "o1" });
    expect(lireEnvoi(undefined)).toBeUndefined();
    for (const corps of [{ reponses: {}, id_user: 9 }, { reponses: {}, anonyme: false }, [{ reponses: {} }], "reponses"]) expect(refusDe(() => lireEnvoi(corps))).toEqual(INVALIDE);
});

test("filtres d'une adresse : absents, ou un nombre entier écrit normalement", () => {
    expect(lireFiltre(undefined, "Quiz")).toBeNull();
    expect(lireFiltre("12", "Quiz")).toBe(12);
    for (const valeur of ["", "0", "-1", "012", "1.5", "1e1", "0x0c", "abc", " 12", ["12"], { gt: "1" }, "2147483648"]) expect(refusDe(() => lireFiltre(valeur, "Quiz"))).toEqual(INVALIDE);
    expect(lireFiltreARemplir({ id_cours: "7" })).toEqual({ id_cours: 7 });
    expect(lireFiltreARemplir({})).toEqual({ id_cours: null });
    expect(refusDe(() => lireFiltreARemplir({ id_groupe: "7" }))).toEqual(INVALIDE);
});
