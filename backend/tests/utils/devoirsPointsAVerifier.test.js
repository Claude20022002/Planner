import { POINTS_MAX, POINT_LONGUEUR_MAX } from "../../../shared/devoirs/pointsAVerifier.js";
import { ajouteUnPoint, entierPositif, lireClasse, lireCorpsPoints, lirePoints } from "../../services/devoirs/pointsAVerifier.js";

// COU-17 : points à vérifier d'un devoir, calculs seuls

describe("lirePoints", () => {
    test.each([["rien", undefined], ["null", null], ["liste vide", []], ["lignes vides", ["", "  "]]])("%s : aucun point", (_, recus) => {
        expect(lirePoints(recus)).toBeNull();
    });

    test("textes nettoyés, dans l'ordre reçu, sans interpréter leur contenu", () => {
        expect(lirePoints(["  Mon nom   est écrit ", "", "<b>Pages</b> numérotées"])).toEqual(["Mon nom est écrit", "<b>Pages</b> numérotées"]);
    });

    test("caractères invisibles retirés, lettres arabes et accents gardés", () => {
        expect(lirePoints(["\u200Fكتبتُ اسمي\u202E", "Été\u200B 2099\uFEFF", "\u200B\u2066"])).toEqual(["كتبتُ اسمي", "Été 2099"]);
    });

    test("cinq points de 120 caractères passent", () => {
        expect(lirePoints(Array(POINTS_MAX).fill("a".repeat(POINT_LONGUEUR_MAX)))).toHaveLength(5);
    });

    test.each([
        ["six points", Array(6).fill("Un point")],
        ["point trop long", ["a".repeat(121)]],
        ["point qui n'est pas un texte", [{ texte: "x" }]],
        ["un nombre parmi les textes", ["Mon nom", 3]],
        ["texte au lieu d'une liste", "Mon nom"],
        ["objet au lieu d'une liste", { 0: "Mon nom", length: 1 }],
        ["six lignes, même vides : jugées avant le nettoyage", Array(6).fill("")],
        ["121 espaces : jugées avant le nettoyage", [" ".repeat(121)]],
        ["retour à la ligne", ["Mon nom\nest écrit"]],
        ["caractère nul", ["Mon nom\u0000"]],
        ["moitié de caractère", ["Mon nom \uD83D"]],
    ])("refusé : %s", (_, recus) => {
        expect(() => lirePoints(recus)).toThrow(expect.objectContaining({ status: 400 }));
    });
});

describe("lireCorpsPoints", () => {
    test("le seul champ attendu passe, null compris", () => {
        expect(lireCorpsPoints({ points_a_verifier: ["Mon nom"] })).toEqual(["Mon nom"]);
        expect(lireCorpsPoints({ points_a_verifier: null })).toBeNull();
    });

    test.each([
        ["aucun corps", undefined], ["null", null], ["une liste", [["Mon nom"]]], ["un texte", "Mon nom"], ["un objet vide", {}],
        ["un champ en plus", { points_a_verifier: null, titre: "x" }],
        ["un champ caché", JSON.parse('{"points_a_verifier":null,"__proto__":{"x":1}}')],
        ["un autre champ", { types_acceptes: ["pdf"] }],
    ])("refusé : %s", (_, corps) => {
        expect(() => lireCorpsPoints(corps)).toThrow(expect.objectContaining({ status: 400 }));
    });
});

describe("lireClasse", () => {
    test("un module, avec ou sans groupe", () => {
        expect(lireClasse({ id_cours: "12", id_groupe: "3" })).toEqual({ idCours: 12, idGroupe: 3 });
        expect(lireClasse({ id_cours: "12" })).toEqual({ idCours: 12, idGroupe: null });
    });

    test.each([
        ["rien", {}], ["deux modules", { id_cours: ["1", "2"] }], ["un objet", { id_cours: { gt: "0" } }],
        ["deux groupes", { id_cours: "1", id_groupe: ["1", "2"] }], ["groupe vide", { id_cours: "1", id_groupe: "" }],
        ["paramètre en plus", { id_cours: "1", id_user: "2" }],
    ])("refusé : %s", (_, parametres) => {
        expect(() => lireClasse(parametres)).toThrow(expect.objectContaining({ status: 400 }));
    });

    test.each(["0", "-1", "1.5", "1e3", "0x10", " 1", "1 OR 1=1", "99999999999", ["1"], 1, null])("entierPositif refuse %p", (valeur) => {
        expect(entierPositif(valeur)).toBeNull();
    });
});

test.each([
    ["un point retiré", ["a", "b"], ["a"], false],
    ["tous retirés", ["a"], null, false],
    ["des mots corrigés", ["Mon nom est ecrit"], ["Mon nom est écrit"], false],
    ["aucun changement", null, null, false],
    ["un point ajouté", ["a"], ["a", "b"], true],
    ["un premier point après la publication", null, ["a"], true],
])("ajouteUnPoint : %s", (_, avant, apres, attendu) => {
    expect(ajouteUnPoint(avant, apres)).toBe(attendu);
});
