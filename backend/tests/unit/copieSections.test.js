// Rôle : MOB-24, copie des sections : ce qui est créé, complété ou laissé, et chaque demande refusée avant toute lecture en base.
import { GROUPES_COPIE_MAX } from "../../../shared/cours/section.js";
import { lireGroupes, preparerCopie } from "../../services/cours/copieSections.js";

const section = (titre, plus = {}) => ({ titre, nature: null, objectif: null, visible: true, visible_du: null, visible_jusqu_au: null, ...plus });

describe("preparerCopie", () => {
    test("une section absente est créée avec son état et ses dates, sans identifiant ni ordre", () => {
        const source = [{ ...section("TP 1", { nature: "TP", objectif: "Écrire une jointure.", visible: false, visible_du: "2099-01-04", visible_jusqu_au: "2099-02-01" }), id_section: 9, ordre: 4, id_user_auteur: 3 }];
        expect(preparerCopie(source, [])).toEqual({
            creer: [{ titre: "TP 1", nature: "TP", objectif: "Écrire une jointure.", visible: false, visible_du: "2099-01-04", visible_jusqu_au: "2099-02-01" }],
            completer: [],
        });
    });

    test("même titre, aux majuscules et aux espaces près : seul le vide se remplit", () => {
        const source = [section("Requêtes", { nature: "TP", objectif: "Nouveau texte.", visible: false, visible_du: "2099-01-04" })];
        const complete = (plus) => preparerCopie(source, [{ id_section: 5, ...section("  REQUÊTES ", plus) }]);
        expect(complete({})).toEqual({ creer: [], completer: [{ id_section: 5, champs: { nature: "TP", objectif: "Nouveau texte." } }] });
        expect(complete({ nature: "TD" })).toEqual({ creer: [], completer: [{ id_section: 5, champs: { objectif: "Nouveau texte." } }] });
        expect(complete({ nature: "TD", objectif: "Déjà écrit." })).toEqual({ creer: [], completer: [] });
    });

    test("un vide ne complète rien et n'efface rien", () => {
        expect(preparerCopie([section("Cours", { objectif: "" })], [{ id_section: 5, ...section("Cours", { nature: "CM" }) }])).toEqual({ creer: [], completer: [] });
    });

    test("deux sections du même titre restent deux, et une seconde copie ne double rien", () => {
        const source = [section("TD", { objectif: "Un." }), section("TD", { objectif: "Deux." })];
        const { creer } = preparerCopie(source, []);
        expect(creer.map((s) => s.objectif)).toEqual(["Un.", "Deux."]);
        expect(preparerCopie(source, creer.map((s, i) => ({ ...s, id_section: i + 1 })))).toEqual({ creer: [], completer: [] });
    });
});

describe("lireGroupes", () => {
    test("les groupes demandés, jusqu'à dix", () => {
        const dix = Array.from({ length: GROUPES_COPIE_MAX }, (_, i) => i + 1);
        expect(lireGroupes({ groupes: dix }, "99")).toEqual(dix);
    });

    test.each([
        ["aucun corps", undefined],
        ["corps nul", null],
        ["liste à la place de l'objet", [2]],
        ["groupes absents", {}],
        ["groupes en texte", { groupes: "2" }],
        ["liste vide", { groupes: [] }],
        ["onze groupes", { groupes: Array.from({ length: 11 }, (_, i) => i + 1) }],
        ["identifiant en texte", { groupes: ["2"] }],
        ["identifiant nul", { groupes: [0] }],
        ["identifiant négatif", { groupes: [-2] }],
        ["identifiant décimal", { groupes: [2.5] }],
        ["objet à la place d'un identifiant", { groupes: [{ id: 2 }] }],
        ["groupe en double", { groupes: [2, 2] }],
        ["groupe de départ", { groupes: [2, 99] }],
        ["champ inconnu", { groupes: [2], id_user_auteur: 1 }],
    ])("refus : %s", (_nom, corps) => {
        expect(() => lireGroupes(corps, "99")).toThrow(expect.objectContaining({ status: 400, code: "COPIE_INVALIDE" }));
    });
});
