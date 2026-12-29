// Rôle : la règle partagée de l'identifiant (caractères invisibles) et la lecture stricte des clés de connexion, sans base.
import express from "express";
import supertest from "supertest";
import { identifiantPropre } from "../../../shared/identifiant.js";
import { cleAEnregistrer, cleBornee, verifierAdresse } from "../../utils/cleConnexion.js";
import { validateUserCreation, validateUserUpdate } from "../../middleware/validationMiddleware.js";

const INVISIBLES = ["\uFFFC", "\uFEFF", "\u200B", "\u200E", "\u200F", "\u202A", "\u202E", "\u2060", "\u2069"];

describe("identifiantPropre", () => {
    test.each(INVISIBLES)("retire le caractère au début, au milieu et à la fin (%#)", (c) => {
        expect(identifiantPropre(`${c} demo${c}.eleve${c} `)).toBe("demo.eleve");
    });
    test("garde les lettres accentuées et arabes", () => {
        for (const texte of ["élève.noël", "طالب", "demo-1_b@ecole.exemple.org"]) expect(identifiantPropre(` ${texte} `)).toBe(texte);
    });
    test("rien de lisible : vide", () => {
        for (const texte of ["", " \uFFFC ", null, undefined]) expect(identifiantPropre(texte)).toBe("");
    });
});

describe("clé à enregistrer", () => {
    test("nettoyée ; vide si rien n'est donné ; un nombre de tableur devient un texte", () => {
        expect(cleAEnregistrer("demo.eleve\uFFFC")).toBe("demo.eleve");
        expect(cleAEnregistrer(undefined)).toBe("");
        expect(cleAEnregistrer(20260001)).toBe("20260001");
    });
    test.each([[["demo"]], [{ a: 1 }], [true], [NaN]])("ni texte ni nombre : refusée (%#)", (valeur) => {
        expect(cleAEnregistrer(valeur)).toBeNull();
    });
    test("1 000 caractères bruts sont nettoyés, 1 001 sont refusés sans l'être", () => {
        expect(cleAEnregistrer(`demo${"\u200B".repeat(996)}`)).toBe("demo");
        expect(cleAEnregistrer(`demo${"\u200B".repeat(997)}`)).toBeNull();
    });
    test("ce qui va au journal est nettoyé et borné à 255", () => {
        expect(cleBornee(`\uFFFC${"x".repeat(5000)}`)).toBe("x".repeat(255));
    });
    test("adresse : forme et longueur", () => {
        expect(verifierAdresse("demo@ecole.exemple.org")).toBeNull();
        expect(verifierAdresse("demo")).toMatch(/valide/);
        expect(verifierAdresse(`${"x".repeat(250)}@a.org`)).toMatch(/255/);
    });
});

describe.each([["création", validateUserCreation], ["changement", validateUserUpdate]])("contrôles de la route, %s", (_nom, controles) => {
    const application = express().use(express.json()).post("/", controles, (req, res) => res.json(req.body));
    const envoyer = (champs) => supertest(application).post("/").send({ nom: "Fictif", prenom: "Camille", ...champs });

    test("identifiant et adresse arrivent nettoyés au contrôleur", async () => {
        const { body } = await envoyer({ identifiant: "demo\uFFFC.eleve", email: "demo@ecole.exemple.org\u200B" }).expect(200);
        expect(body).toMatchObject({ identifiant: "demo.eleve", email: "demo@ecole.exemple.org" });
    });
    test.each([
        ["identifiant en tableau", { identifiant: ["demo"] }],
        ["identifiant en objet", { identifiant: { a: 1 } }],
        ["identifiant de 256 caractères", { identifiant: "x".repeat(256) }],
        ["identifiant avec un espace", { identifiant: "demo eleve" }],
        ["adresse en tableau", { email: ["demo@ecole.exemple.org"] }],
        ["adresse en objet", { email: { a: 1 } }],
        ["adresse mal formée", { email: "demo" }],
        ["adresse trop longue", { email: `demo@ecole.exemple.org${"\u200B".repeat(1000)}` }],
    ])("%s : refus", async (_cas, champs) => {
        await envoyer(champs).expect(400);
    });
});
