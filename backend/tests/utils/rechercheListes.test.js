import { Op } from "sequelize";
import { filtreComptes, filtreEtudiants, motifRecherche, ordreComptes } from "../../services/recherche/listes.js";

// fix-recherche-comptes : la recherche et le tri des listes de comptes et d'étudiants, faits par le serveur
describe("motifRecherche", () => {
    it("rend null sans texte à chercher", () => {
        for (const q of [undefined, null, "", "   ", ["a"], 12]) expect(motifRecherche(q)).toBeNull();
    });

    it("cherche le texte n'importe où, sans les espaces autour", () => {
        expect(motifRecherche("  Sefrioui ")).toBe("%Sefrioui%");
    });

    it("prend littéralement %, _ et \\ tapés par l'utilisateur", () => {
        expect(motifRecherche("50%_a\\b")).toBe("%50\\%\\_a\\\\b%");
    });

    it("coupe un texte de plus de 100 caractères", () => {
        expect(motifRecherche("x".repeat(250))).toBe(`%${"x".repeat(100)}%`);
    });
});

describe("filtres", () => {
    it("comptes : nom, prénom, identifiant ou e-mail", () => {
        const motif = { [Op.like]: "%ali%" };
        expect(filtreComptes("ali")).toEqual({ [Op.or]: [{ nom: motif }, { prenom: motif }, { identifiant: motif }, { email: motif }] });
    });

    it("étudiants : nom et prénom du compte, ou numéro", () => {
        const motif = { [Op.like]: "%E12%" };
        expect(filtreEtudiants("E12")).toEqual({ [Op.or]: [{ "$user.nom$": motif }, { "$user.prenom$": motif }, { numero_etudiant: motif }] });
    });

    it("sans recherche, aucune condition", () => {
        expect(filtreComptes("")).toEqual({});
        expect(Object.getOwnPropertySymbols(filtreEtudiants(" "))).toEqual([]);
    });
});

describe("ordreComptes", () => {
    it("trie sur une colonne permise, puis sur id_user", () => {
        expect(ordreComptes("nom", "asc")).toEqual([["nom", "ASC"], ["id_user", "ASC"]]);
        expect(ordreComptes("email", "desc")).toEqual([["email", "DESC"], ["id_user", "DESC"]]);
    });

    it("un sens inconnu vaut croissant", () => {
        expect(ordreComptes("prenom", "n'importe")).toEqual([["prenom", "ASC"], ["id_user", "ASC"]]);
    });

    it("une colonne hors de la liste garde l'ordre d'aujourd'hui", () => {
        for (const tri of [undefined, "password_hash", "role", "id_user; DROP TABLE Users"]) {
            expect(ordreComptes(tri, "asc")).toEqual([["id_user", "DESC"]]);
        }
    });
});
