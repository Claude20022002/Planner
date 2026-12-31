// Rôle : quel compte une saisie désigne, la limite d'essais qui le suit, et la création nettoyée, sur une table de comptes simulée.
import { jest } from "@jest/globals";
import express from "express";
import supertest from "supertest";

process.env.RATE_LIMIT_PERSISTANT = "false";

let comptes = [];
// La base compare sans casse ni accents (utf8mb4_unicode_ci) ; U+FFFC, lui, y compte
const comparaison = (texte) => texte?.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const findOne = jest.fn(async ({ where }) => {
    const [champ, valeur] = Object.entries(where)[0];
    return comptes.find((c) => c[champ] && comparaison(c[champ]) === comparaison(valeur)) ?? null;
});
const create = jest.fn(async (donnees) => {
    const compte = { id_user: comptes.length + 1, ...donnees };
    comptes.push(compte);
    return { ...compte, toJSON: () => ({ ...compte }) };
});
const scope = jest.fn(() => ({ findOne }));
const fiche = { create: jest.fn() };
jest.unstable_mockModule("../../models/index.js", () => ({
    Users: { findOne, create, scope }, Etudiant: fiche, Enseignant: fiche, Appartenir: fiche, PasswordResetToken: fiche,
    Groupe: { findByPk: async (id) => (id === 3 ? { id_groupe: 3 } : null) },
}));
jest.unstable_mockModule("../../models/acces.js", () => ({ enTransaction: (fn) => fn({}), requete: jest.fn() }));

const { compteParCle, creerCompte, importerComptes } = await import("../../services/comptes.js");
const { chercherCompteDemande } = await import("../../middleware/compteDemande.js");
const { loginCompteRateLimiter, resetRateLimiters } = await import("../../middleware/rateLimiterMiddleware.js");

const COMPTE = { id_user: 7, identifiant: "élodie.essai", email: "elodie@ecole.exemple.org" };
const MOT_DE_PASSE = "Une-Phrase-Longue-2026";

beforeEach(async () => {
    jest.clearAllMocks();
    comptes = [{ ...COMPTE }];
    await resetRateLimiters();
});

describe("compteParCle", () => {
    test("par identifiant, par adresse, et avec un caractère invisible", async () => {
        for (const saisie of ["élodie.essai", " elodie@ecole.exemple.org ", "élodie.essai\uFFFC", "elodie@ecole\u2060.exemple.org"]) {
            expect((await compteParCle(saisie))?.id_user).toBe(7);
        }
    });
    test("deux comptes qui ne diffèrent que par le caractère : chacun ouvre le sien", async () => {
        comptes.push({ id_user: 8, identifiant: "élodie.essai\uFFFC", email: null });
        expect((await compteParCle("élodie.essai")).id_user).toBe(7);
        expect((await compteParCle("élodie.essai\uFFFC")).id_user).toBe(8);
    });
    test.each([
        ["nombre", 7], ["tableau", ["élodie.essai"]], ["objet", { a: 1 }], ["rien", undefined],
        ["256 caractères", "x".repeat(256)], ["1 001 caractères bruts", `élodie.essai${"\u200B".repeat(989)}`], ["seulement invisible", "\uFFFC\u200B"],
    ])("%s : aucun compte, et aucune lecture de la base", async (_cas, saisie) => {
        expect(await compteParCle(saisie)).toBeNull();
        expect(findOne).not.toHaveBeenCalled();
    });
    test("autant de lectures pour un compte connu que pour un inconnu", async () => {
        await compteParCle("élodie.essai");
        const connu = findOne.mock.calls.length;
        findOne.mockClear();
        await compteParCle("personne");
        expect(findOne.mock.calls.length).toBe(connu);
    });
});

describe("limite d'essais par compte", () => {
    const application = express().use(express.json())
        .post("/", chercherCompteDemande, loginCompteRateLimiter, (req, res) => res.sendStatus(req.body.password === MOT_DE_PASSE ? 200 : 401));
    const essai = (identifiant, password = "faux") => supertest(application).post("/").send({ identifiant, password });
    const suite = async (saisies) => {
        const reponses = [];
        for (const saisie of saisies) reponses.push(await essai(saisie));
        return reponses.map((r) => r.status);
    };
    const DIX = Array(10).fill(401);

    test("elle suit le compte trouvé, quelle que soit l'écriture", async () => {
        const ecritures = ["élodie.essai", "elodie.essai", "ELODIE.ESSAI", "élodie.essai\uFFFC", "elodie@ecole.exemple.org", "Elodie@ecole.exemple.org\u200B"];
        expect(await suite([...ecritures, ...ecritures.slice(0, 4)])).toEqual(DIX);
        expect((await essai("èlodie.essai", MOT_DE_PASSE)).status).toBe(429);
    });
    test("la réponse n'annonce aucun décompte, que le compte existe ou non", async () => {
        const vues = [];
        for (const saisie of ["élodie.essai", "elodie@ecole.exemple.org", "zoe.absente", "zoe@ecole.exemple.org"]) {
            const { status, text, headers } = await essai(saisie);
            vues.push({ status, text, entetes: Object.keys(headers).sort() });
        }
        expect(vues).toEqual(Array(4).fill(vues[0]));
        expect(vues[0].entetes.filter((nom) => nom.startsWith("x-ratelimit"))).toEqual([]);
    });
    test("un texte sans compte a la même limite, d'une écriture à l'autre", async () => {
        const ecritures = ["zoé.absente", "zoe.absente", "ZOE.ABSENTE", "zoé.absente\uFFFC", "\u200Bzoe.absente"];
        expect(await suite([...ecritures, ...ecritures])).toEqual(DIX);
        expect((await essai("zoè.absente")).status).toBe(429);
    });
    test("un texte ne prend pas la place d'un compte, et une réussite ne compte pas", async () => {
        await suite(Array(10).fill("7"));
        await suite(Array(10).fill("compte:7"));
        for (let i = 0; i < 12; i += 1) expect((await essai("élodie.essai", MOT_DE_PASSE)).status).toBe(200);
    });
});

describe("création et import", () => {
    const personne = { nom: "Fictif", prenom: "Camille", role: "etudiant", password: MOT_DE_PASSE };

    test("les deux clés sont enregistrées nettoyées", async () => {
        const { user } = await creerCompte({ ...personne, identifiant: "nouveau\uFFFC", email: "nouveau@ecole.exemple.org\u200B" });
        expect(user).toMatchObject({ identifiant: "nouveau", email: "nouveau@ecole.exemple.org" });
    });
    test("un doublon caché par le caractère est refusé (409)", async () => {
        const { refus } = await creerCompte({ ...personne, identifiant: "élodie.essai\uFFFC" });
        expect(refus.statut).toBe(409);
        expect(create).not.toHaveBeenCalled();
    });
    test.each([["tableau", { identifiant: ["demo"] }], ["objet", { email: { a: 1 }, identifiant: "demo" }], ["adresse mal formée", { identifiant: "demo", email: "demo" }]])("%s : refus (400)", async (_cas, champs) => {
        expect((await creerCompte({ ...personne, ...champs })).refus.statut).toBe(400);
        expect(create).not.toHaveBeenCalled();
    });
    test("import : la ligne illisible est signalée, les autres passent", async () => {
        const { success, errors } = await importerComptes([null, { ...personne, identifiant: ["demo"] }, { ...personne, identifiant: "import.un\u200B" }]);
        expect(errors).toHaveLength(2);
        expect(success.map((u) => u.identifiant)).toEqual(["import.un"]);
        expect(success[0]).not.toHaveProperty("password_hash");
    });
    test("import : une ligne vide au milieu, un profil en liste ou un groupe inconnu n'arrêtent rien", async () => {
        const { success, errors } = await importerComptes([
            { ...personne, identifiant: "ligne.un", id_groupe: "3" }, null,
            { ...personne, identifiant: "ligne.trois", profil: [] },
            { ...personne, identifiant: "ligne.quatre", profil: { niveau: { a: 1 } } },
            { ...personne, identifiant: "ligne.cinq", id_groupe: 99 },
            { ...personne, identifiant: "ligne.six" },
        ]);
        expect(success.map((u) => u.identifiant)).toEqual(["ligne.un", "ligne.six"]);
        expect(errors.map((e) => e.error)).toEqual([...Array(3).fill("Ligne d'import invalide"), "Ce groupe n'existe pas"]);
        expect(fiche.create).toHaveBeenCalledWith({ id_user_etudiant: expect.any(Number), id_groupe: 3 }, expect.anything());
    });
});
