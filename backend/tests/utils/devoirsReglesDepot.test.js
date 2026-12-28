import { FAMILLES_DEPOT, POIDS_DEPOT_MO, familleDe } from "../../../shared/devoirs/reglesDepot.js";
import { TAILLE_MAX_DEVOIR, TYPES_FICHIER_DEVOIR } from "../../services/devoirs/fichiers.js";
import { limitesDe, lireReglesDepot, refusDeCopie, resserre } from "../../services/devoirs/reglesDepot.js";

// COU-17 : règles de dépôt d'un devoir, calculs seuls

const MO = 1024 * 1024;
const AUCUNE = { types_acceptes: null, poids_max_mo: null, points_a_verifier: null };
const DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

describe("listes communes", () => {
    test("elles couvrent exactement ce que Planner accepte", () => {
        expect(Object.values(FAMILLES_DEPOT).flat().sort()).toEqual([...TYPES_FICHIER_DEVOIR].sort());
        expect(POIDS_DEPOT_MO.at(-1) * MO).toBe(TAILLE_MAX_DEVOIR);
        expect([familleDe("image/webp"), familleDe("text/html")]).toEqual(["image", null]);
    });
});

describe("lireReglesDepot", () => {
    test("rien, tout coché ou 20 Mo : aucune règle", () => {
        expect(lireReglesDepot()).toEqual(AUCUNE);
        expect(lireReglesDepot({ types_acceptes: ["image", "pdf", "word", "powerpoint"], poids_max_mo: 20, points_a_verifier: ["", "  "] })).toEqual(AUCUNE);
    });

    test("types sans doublon et dans l'ordre, textes nettoyés", () => {
        expect(lireReglesDepot({ types_acceptes: ["word", "pdf", "word"], poids_max_mo: 5, points_a_verifier: ["  Mon nom\n est écrit ", ""] })).toEqual({
            types_acceptes: ["pdf", "word"], poids_max_mo: 5, points_a_verifier: ["Mon nom est écrit"],
        });
    });

    test.each([
        ["aucun type", { types_acceptes: [] }],
        ["type inconnu", { types_acceptes: ["pdf", "zip"] }],
        ["type caché dans l'objet", { types_acceptes: ["constructor"] }],
        ["types en texte", { types_acceptes: "pdf" }],
        ["poids hors liste", { poids_max_mo: 7 }],
        ["poids en texte", { poids_max_mo: "5" }],
        ["six points", { points_a_verifier: Array(6).fill("Un point") }],
        ["point trop long", { points_a_verifier: ["a".repeat(121)] }],
        ["point qui n'est pas un texte", { points_a_verifier: [{ texte: "x" }] }],
    ])("refusé : %s", (_, donnees) => {
        expect(() => lireReglesDepot(donnees)).toThrow(expect.objectContaining({ status: 400 }));
    });

    test("cinq points de 120 caractères passent", () => {
        expect(lireReglesDepot({ points_a_verifier: Array(5).fill("a".repeat(120)) }).points_a_verifier).toHaveLength(5);
    });
});

describe("limitesDe", () => {
    test("sans règle, un devoir garde les limites de Planner", () => {
        for (const devoir of [{}, AUCUNE]) {
            expect(limitesDe(devoir)).toEqual({ familles: ["pdf", "word", "powerpoint", "image"], types: TYPES_FICHIER_DEVOIR, tailleMax: TAILLE_MAX_DEVOIR, points: [] });
        }
    });

    test("si Planner accepte moins un jour, sa limite l'emporte", () => {
        const planner = { types: ["application/pdf", "image/png"], tailleMax: 4 * MO };
        expect(limitesDe({ types_acceptes: ["pdf", "word"], poids_max_mo: 10 }, planner)).toMatchObject({ types: ["application/pdf"], tailleMax: 4 * MO });
        // Plus aucun type commun : le devoir reste possible à rendre
        expect(limitesDe({ types_acceptes: ["word"] }, planner).types).toEqual(planner.types);
    });
});

describe("resserre", () => {
    const regle = { types_acceptes: ["pdf"], poids_max_mo: 10, points_a_verifier: ["Mon nom est ecrit"] };
    test.each([
        ["un type ajouté", { ...regle, types_acceptes: ["pdf", "word"] }, false],
        ["tous les types", { ...regle, types_acceptes: null }, false],
        ["un poids augmenté", { ...regle, poids_max_mo: null }, false],
        ["un point retiré", { ...regle, points_a_verifier: null }, false],
        ["les mots d'un point corrigés", { ...regle, points_a_verifier: ["Mon nom est écrit"] }, false],
        ["un type remplacé", { ...regle, types_acceptes: ["word"] }, true],
        ["un poids baissé", { ...regle, poids_max_mo: 5 }, true],
        ["un point ajouté", { ...regle, points_a_verifier: ["Mon nom est écrit", "Pages numérotées"] }, true],
    ])("%s", (_, apres, attendu) => {
        expect(resserre(regle, apres)).toBe(attendu);
    });

    test("poser une première règle après la publication resserre", () => {
        expect(resserre(AUCUNE, { ...AUCUNE, types_acceptes: ["pdf"] })).toBe(true);
        expect(resserre(AUCUNE, AUCUNE)).toBe(false);
    });
});

describe("refusDeCopie", () => {
    const limites = limitesDe({ types_acceptes: ["pdf", "word"], poids_max_mo: 5 });
    test("type attendu et poids juste à la limite : acceptés", () => {
        expect(refusDeCopie({ type_mime: "application/pdf", taille: 5 * MO }, limites)).toBeNull();
        expect(refusDeCopie({ type_mime: DOCX, taille: 1 }, limites)).toBeNull();
    });

    test("le refus dit ce qui est attendu", () => {
        expect(refusDeCopie({ type_mime: "image/png", taille: 1 }, limites)).toEqual({ status: 400, code: "TYPE_REFUSE", message: "Ce devoir accepte PDF ou Word" });
        expect(refusDeCopie({ type_mime: "application/pdf", taille: 5 * MO + 1 }, limites)).toEqual({ status: 413, code: "POIDS_REFUSE", message: "Ce devoir accepte 5 Mo au plus" });
    });
});
