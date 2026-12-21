// ADM-01, lot c, R0 : les quatre contrôles communs que les lots c1a, c2c et c3a ont écrits chacun
// de leur côté (exigerSoi, exigerDroitOuSoi, exigerDroitParmi, exigerPersonnel), réunis dans
// habilitationMiddleware.js. Petite application de test sur les vrais authenticateToken ;
// l'identifiant d'URL décide de « soi », jamais le corps.
import express from "express";
import request from "supertest";
import { authenticateToken } from "../../../middleware/authMiddleware.js";
import { parseCookies } from "../../../middleware/cookieMiddleware.js";
import { exigerDroit, exigerDroitOuSoi, exigerDroitParmi, exigerPersonnel, exigerPortee, exigerSoi } from "../../../middleware/habilitationMiddleware.js";
import { remplacerRoles } from "../../../services/habilitations/attribution.js";
import { closeDatabase, createUser, loginAs, resetDatabase } from "../helpers/testApp.js";

const ok = (req, res) => res.json({ ok: true, estSoi: Boolean(req.estSoi) });
const essai = express();
essai.use(parseCookies, express.json());
essai.get("/comptes/:id", authenticateToken, exigerDroitOuSoi("comptes.lire"), exigerPortee("comptes.lire", () => Promise.reject(new Error("pas de portée pour soi"))), ok);
essai.get("/profil/:id", authenticateToken, exigerDroit("compte.soi"), exigerSoi(), ok);
essai.post("/demandes", authenticateToken, exigerDroitParmi("changements.demander", "changements.traiter"), ok);
essai.get("/surveillances", authenticateToken, exigerPersonnel(), ok);
essai.use((erreur, req, res, _next) => res.status(500).json({ message: erreur.message }));

let admin;
const appel = async (user, methode, url, corps) => {
    const { accessCookie } = await loginAs(user);
    return request(essai)[methode](url).set("Cookie", accessCookie).send(corps);
};
const avecRoles = async (roles) => {
    const compte = await createUser("enseignant");
    await remplacerRoles(admin, compte.id_user, { roles });
    return compte;
};

beforeAll(async () => {
    await resetDatabase();
    admin = await createUser("admin");
});
afterAll(async () => {
    await closeDatabase();
});

test("exigerSoi : son identifiant passe, celui d'un autre est refusé en 403, le corps ne compte pas", async () => {
    const moi = await createUser("etudiant");
    const autre = await createUser("etudiant");
    expect((await appel(moi, "get", `/profil/${moi.id_user}`)).status).toBe(200);
    const refus = await appel(moi, "get", `/profil/${autre.id_user}`);
    expect(refus.status).toBe(403);
    expect(refus.body.code).toBe("DROIT_REQUIS");
    expect((await appel(moi, "get", `/profil/abc`)).status).toBe(403);
    expect((await request(essai).get(`/profil/${moi.id_user}`)).status).toBe(401);
});

test("exigerDroitOuSoi : soi passe sans droit et sans lecture de portée ; un autre exige le droit", async () => {
    const moi = await createUser("etudiant");
    const res = await appel(moi, "get", `/comptes/${moi.id_user}`);
    expect(res.status).toBe(200);
    expect(res.body.estSoi).toBe(true);
    expect((await appel(moi, "get", `/comptes/${admin.id_user}`, { id: moi.id_user })).status).toBe(403);
    expect((await appel(admin, "get", `/comptes/${moi.id_user}`)).status).toBe(200);
});

test("exigerDroitParmi : l'un ou l'autre des droits suffit, aucun des deux : 403", async () => {
    const enseignant = await avecRoles(["enseignant"]);
    const secretariat = await avecRoles(["scolarite"]);
    const comptable = await avecRoles(["comptabilite"]);
    expect((await appel(enseignant, "post", "/demandes")).status).toBe(200);
    expect((await appel(secretariat, "post", "/demandes")).status).toBe(200);
    expect((await appel(comptable, "post", "/demandes")).status).toBe(403);
});

test("exigerPersonnel : les huit rôles du personnel passent, l'enseignant et l'étudiant non", async () => {
    expect((await appel(await avecRoles(["comptabilite"]), "get", "/surveillances")).status).toBe(200);
    expect((await appel(await avecRoles(["vie_scolaire"]), "get", "/surveillances")).status).toBe(200);
    expect((await appel(await avecRoles(["enseignant"]), "get", "/surveillances")).status).toBe(403);
    expect((await appel(await createUser("etudiant"), "get", "/surveillances")).status).toBe(403);
});
