// Deux écoles et le même identifiant d'événement : chaque accès reste local à l'école de la requête.
import { jest } from "@jest/globals";
import { Sequelize } from "sequelize";
import request from "supertest";
import app from "../../app.js";
import connexionA from "../../config/db.js";
import { dansEtablissement, etablissementParDefaut } from "../../contexte/etablissement.js";
import { enregistrerEtablissement, oublierEtablissements } from "../../middleware/etablissementMiddleware.js";
import { migrateurPour } from "../../migrations/migrator.js";
import { Evenement } from "../../models/index.js";
import { creerEtablissement } from "./helpers/fabriqueEtablissement.js";
import { closeDatabase, createUser, PASSWORD, resetDatabase } from "./helpers/testApp.js";

jest.setTimeout(240000);

const BASE_B = "planner_evenements_fichiers_b_test";
const HOTE_A = "evenements-a.planner.test";
const HOTE_B = "evenements-b.planner.test";
let connexionB, serveur, a, b;

const preparer = (ecole) => dansEtablissement(ecole, async () => {
    const admin = await createUser("admin");
    const evenement = await Evenement.create({
        titre: "Rentrée fictive", date_debut: "2026-09-15", date_fin: "2026-09-15", id_user_createur: admin.id_user,
    });
    return { admin, evenement };
});

const connecter = async (hote, { admin, evenement }) => {
    const agent = request.agent(serveur);
    const login = await agent.post("/api/auth/login").set("Host", hote).set("X-Client", "mobile")
        .send({ email: admin.email, password: PASSWORD }).expect(200);
    const jeton = login.body.access_token;
    expect(jeton).toEqual(expect.any(String));
    const chemin = `/api/evenements/${evenement.id_evenement}/fichiers`;
    const demander = (methode, cible, origine = hote) => request(serveur)[methode](cible).set("Host", origine).set("Authorization", `Bearer ${jeton}`);
    return {
        liste: (origine) => demander("get", chemin, origine),
        octets: () => demander("get", `${chemin}/1`).set("Range", "bytes=0-7"),
        deposer: (nom) => demander("put", `${chemin}/1?nom=${nom}`).set("Content-Type", "application/pdf").send(Buffer.from(`%PDF-1.4\n${nom}\n`)),
    };
};

beforeAll(async () => {
    await resetDatabase({ neuve: true });
    await connexionA.query(`CREATE DATABASE \`${BASE_B}\``);
    const { username, password } = connexionA.config;
    connexionB = new Sequelize(BASE_B, username, password, { ...connexionA.options, logging: false });
    await migrateurPour(connexionB).up();
    const ecoleA = etablissementParDefaut();
    const ecoleB = creerEtablissement("evenements-b", connexionB);
    enregistrerEtablissement(HOTE_A, ecoleA);
    enregistrerEtablissement(HOTE_B, ecoleB);
    a = await preparer(ecoleA);
    b = await preparer(ecoleB);
    serveur = app.listen(0);
});

afterAll(async () => {
    oublierEtablissements();
    if (serveur) await new Promise((fin) => serveur.close(fin));
    if (connexionB) {
        await connexionB.close();
        await connexionA.query(`DROP DATABASE \`${BASE_B}\``);
    }
    await closeDatabase();
});

test("même événement et même rang : métadonnées et octets restent dans leur école", async () => {
    expect(a.evenement.id_evenement).toBe(b.evenement.id_evenement);
    const [alpha, beta] = await Promise.all([connecter(HOTE_A, a), connecter(HOTE_B, b)]);
    await alpha.deposer("alpha.pdf").expect(200);
    expect((await beta.liste().expect(200)).body).toEqual({ affiche: null, pieces_jointes: [] });
    await beta.octets().expect(404);
    await beta.deposer("beta.pdf").expect(200);
    const [la, lb] = await Promise.all([alpha.liste().expect(200), beta.liste().expect(200)]);
    expect(la.body.pieces_jointes[0].nom).toBe("alpha.pdf");
    expect(lb.body.pieces_jointes[0].nom).toBe("beta.pdf");
    const [fa, fb] = await Promise.all([alpha.octets().expect(206), beta.octets().expect(206)]);
    expect(fa.headers.etag).not.toBe(fb.headers.etag);
    await alpha.liste(HOTE_B).expect(401);
});
