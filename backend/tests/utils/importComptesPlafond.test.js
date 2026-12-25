// Vérifie le plafond de 1 000 lignes de l'import de comptes, après les gardes (QUA-19, limite des corps JSON, avenant A4).
import express from "express";
import supertest from "supertest";
import { jest } from "@jest/globals";
import { asyncHandler } from "../../middleware/asyncHandler.js";

const importUsers = jest.fn((_req, res) => res.status(201).json({ ok: true }));
const laisserPasser = (_req, _res, next) => next();
const rien = jest.fn();
jest.unstable_mockModule("../../services/mfa.js", () => ({ reinitialiser: rien }));
jest.unstable_mockModule("../../services/journalSecurite.js", () => ({ contexteDe: rien }));
jest.unstable_mockModule("../../utils/erreursPlanning.js", () => ({ planification: (fn) => fn }));
jest.unstable_mockModule("../../services/desactivation/apercu.js", () => ({ apercuDesactivation: rien }));
jest.unstable_mockModule("../../services/desactivation/desactivation.js", () => ({ annulerProgrammation: rien, desactiver: rien, reactiver: rien }));
jest.unstable_mockModule("../../services/desactivation/lot.js", () => ({ apercuLot: rien, desactiverEnLot: rien, retablirEnLot: rien }));
jest.unstable_mockModule("../../services/desactivation/anonymisation.js", () => ({ anonymiser: rien }));
jest.unstable_mockModule("../../controllers/index.js", () => ({
    getAllUsers: rien, getUserById: rien, createUser: rien, updateUser: rien, deleteUser: rien, importUsers, getRolesCompte: rien, putRolesCompte: rien,
}));
jest.unstable_mockModule("../../middleware/index.js", () => ({
    authenticateToken: (req, res, next) => (req.get("Authorization") ? next() : res.sendStatus(401)),
    asyncHandler, validateUserCreation: laisserPasser, validateUserUpdate: laisserPasser, handleValidationErrors: laisserPasser,
}));
jest.unstable_mockModule("../../middleware/habilitationMiddleware.js", () => ({
    exigerDroit: (droit) => (req, res, next) => (req.get("X-Droit") === droit ? next() : res.sendStatus(403)),
    exigerDroitOuSoi: () => laisserPasser,
}));

const application = express().use(express.json({ limit: "10mb" }));
application.use("/users", (await import("../../routes/userRoutes.js")).default);
const client = supertest(application);
const lignes = (n) => Array.from({ length: n }, (_, i) => ({ nom: "Fictif", prenom: `Compte ${i}`, email: `compte${i}@exemple.test`, role: "enseignant" }));
const importer = (corps, entetes = { Authorization: "Bearer fictif", "X-Droit": "comptes.ecrire" }) => client.post("/users/import").set(entetes).send(corps);

beforeEach(() => importUsers.mockClear());

test("1 000 lignes : le contrôleur reçoit le lot", async () => {
    expect((await importer({ users: lignes(1000) })).status).toBe(201);
    expect(importUsers).toHaveBeenCalledTimes(1);
});

test("1 001 lignes : 400 avec la limite, et le contrôleur n'est pas appelé", async () => {
    const reponse = await importer({ users: lignes(1001) });
    expect(reponse.status).toBe(400);
    expect(reponse.body).toMatchObject({ code: "IMPORT_TROP_DE_LIGNES" });
    expect(importUsers).not.toHaveBeenCalled();
});

test("les gardes passent avant le plafond : sans droit, 403 même au-delà de la limite", async () => {
    expect((await importer({ users: lignes(1001) }, { Authorization: "Bearer fictif" })).status).toBe(403);
    expect((await importer({ users: lignes(1001) }, {})).status).toBe(401);
    expect(importUsers).not.toHaveBeenCalled();
});
