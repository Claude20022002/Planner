// Vérifie le plafond, l'ordre des gardes et le bilan par ligne des deux imports.
import express from "express";
import supertest from "supertest";
import { jest } from "@jest/globals";
import { asyncHandler } from "../../middleware/asyncHandler.js";

const comptes = { findOne: jest.fn(async () => ({ id_user: 1 })), create: jest.fn() };
const fiche = () => ({
    findOne: jest.fn(async () => null),
    findByPk: jest.fn(async (_id, options) => options?.include ? { id_user: 1 } : null),
    create: jest.fn(async () => ({ id_user: 1 })),
});
const enseignants = fiche();
const etudiants = fiche();
jest.unstable_mockModule("../../models/index.js", () => ({
    Users: comptes, Enseignant: enseignants, Etudiant: etudiants,
    Campus: {}, CompetenceEnseignant: {}, Cours: {}, Creneau: {}, Groupe: {}, Appartenir: {}, Filiere: {},
}));
jest.unstable_mockModule("../../models/acces.js", () => ({ enTransaction: (fn) => fn({}) }));
jest.unstable_mockModule("../../services/comptes.js", () => ({
    collisionCleConnexion: async () => null,
    creerLienInvitation: jest.fn(),
    empreinteInutilisable: jest.fn(),
    envoyerInvitation: jest.fn(),
    verifierIdentifiant: () => null,
}));
jest.unstable_mockModule("../../services/habilitations/roles.js", () => ({
    aRole: () => true, avecRoles: async (compte) => compte, estCompteGere: jest.fn(), codesRoles: () => [], porteesDe: () => [],
}));
jest.unstable_mockModule("../../services/planning/enseignants.js", () => ({ chargesEnseignants: jest.fn(), disponibiliteEnseignant: jest.fn() }));
jest.unstable_mockModule("../../services/planning/mesClasses.js", () => ({ mesClasses: jest.fn() }));
jest.unstable_mockModule("../../services/etudiants/portee.js", () => ({ groupesDansPortee: jest.fn() }));
jest.unstable_mockModule("../../services/enseignants/portee.js", () => ({ aUnServiceDansPortee: jest.fn() }));
jest.unstable_mockModule("../../services/habilitations/portee.js", () => ({ conditionPortee: jest.fn() }));

const laisserPasser = (_req, _res, next) => next();
jest.unstable_mockModule("../../middleware/index.js", () => ({
    authenticateToken: (req, res, next) => req.get("Authorization") ? next() : res.sendStatus(401),
    asyncHandler,
    validateEnseignantCreation: laisserPasser, validateEnseignantUpdate: laisserPasser,
    validateEtudiantCreation: laisserPasser, validateEtudiantUpdate: laisserPasser, handleValidationErrors: laisserPasser, validateCompetences: laisserPasser,
}));
jest.unstable_mockModule("../../middleware/habilitationMiddleware.js", () => ({
    exigerDroit: (droit) => (req, res, next) => req.get("X-Droit") === droit ? next() : res.sendStatus(403),
    exigerDroitOuSoi: () => laisserPasser,
}));
jest.unstable_mockModule("../../controllers/index.js", async () => ({
    ...await import("../../controllers/enseignantController.js"),
    ...await import("../../controllers/etudiantController.js"),
}));

const application = express();
application.use(express.json({ limit: "10mb" }));
application.use("/enseignants", (await import("../../routes/enseignantRoutes.js")).default);
application.use("/etudiants", (await import("../../routes/etudiantRoutes.js")).default);
application.use((_err, _req, res, _next) => res.sendStatus(500));
const client = supertest(application);
const ligneEnseignant = { email: "compte@exemple.test", nom: "Fictif", prenom: "Camille", specialite: "Sciences", departement: "Sciences" };
const ligneEtudiant = { identifiant: "eleve-fictif", nom: "Fictif", prenom: "Camille", numero_etudiant: 123, niveau: "3A", password: "initial" };

const cas = [
    ["enseignants", ligneEnseignant, enseignants],
    ["etudiants", ligneEtudiant, etudiants],
];
const envoyer = (famille, lignes) => client.post(`/${famille}/import`)
    .set("Authorization", "fictif").set("X-Droit", `${famille}.ecrire`).send({ [famille]: lignes });

beforeEach(() => jest.clearAllMocks());

describe.each(cas)("import %s", (famille, ligne, modele) => {
    test("les gardes précèdent le contrôle du lot", async () => {
        const corps = { [famille]: Array(1001).fill(ligne) };
        await client.post(`/${famille}/import`).send(corps).expect(401);
        await client.post(`/${famille}/import`).set("Authorization", "fictif").send(corps).expect(403);
        expect(comptes.findOne).not.toHaveBeenCalled();
        expect(modele.create).not.toHaveBeenCalled();
    });

    test("1 000 lignes sont traitées", async () => {
        const { body } = await envoyer(famille, Array(1000).fill(ligne)).expect(201);
        expect(body).toMatchObject({ total: 1000, successCount: 1000, errorCount: 0 });
        expect(modele.create).toHaveBeenCalledTimes(1000);
    });

    test("un lot au-dessus du plafond reçoit le format commun", async () => {
        const { body } = await envoyer(famille, Array(1001).fill(ligne)).expect(400);
        expect(body).toMatchObject({ code: "IMPORT_TROP_DE_LIGNES", limite: 1000 });
        expect(body.message).toMatch(/Divisez le fichier/);
        expect(comptes.findOne).not.toHaveBeenCalled();
        expect(comptes.create).not.toHaveBeenCalled();
        expect(modele.create).not.toHaveBeenCalled();
    });

    test("les lignes de format invalide sont signalées et les autres passent", async () => {
        const { body } = await envoyer(famille, [null, { ...ligne, nom: ["Fictif"] }, ligne]).expect(201);
        expect(body).toMatchObject({ total: 3, successCount: 1, errorCount: 2 });
        expect(body.errors.map(({ error }) => error)).toEqual(["Ligne d'import invalide", "Ligne d'import invalide"]);
        expect(comptes.findOne).toHaveBeenCalledTimes(1);
        expect(modele.create).toHaveBeenCalledTimes(1);
    });

    test("une panne de la base ne met aucune donnée de la ligne dans le journal ni dans la réponse", async () => {
        const donnees = ["compte@exemple.test", "eleve-fictif", "+212600000000", "$2b$12$empreinte"];
        const panne = Object.assign(new Error(`Duplicate entry '${donnees.join(" ")}'\n    at faux (C:/faux.js:1:1)`), {
            name: "SequelizeUniqueConstraintError", sql: `INSERT ${donnees}`, parameters: donnees, original: { code: "ER_DUP_ENTRY" },
        });
        modele.create.mockRejectedValueOnce(panne);
        const journal = jest.spyOn(console, "error").mockImplementation(() => {});
        try {
            const { body } = await envoyer(famille, [ligne, ligne]).expect(201);
            expect(body).toMatchObject({ successCount: 1, errorCount: 1, errors: [{ error: "Erreur lors de la création" }] });
            expect(journal).toHaveBeenCalledTimes(1);
            const [texte, ...reste] = journal.mock.calls[0];
            expect(reste).toEqual([]);
            expect(texte).toMatch(/ligne 1 non créée : SequelizeUniqueConstraintError \(ER_DUP_ENTRY\)/);
            for (const interdit of [...donnees, "\n", "faux.js"]) expect(texte).not.toContain(interdit);
        } finally {
            journal.mockRestore();
        }
    });
});
