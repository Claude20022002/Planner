// VSC-15 : fichiers et purge dans deux bases d'école avec les mêmes identifiants.
import { jest } from "@jest/globals";
import { Sequelize } from "sequelize";
import request from "supertest";
import app from "../../app.js";
import connexionA from "../../config/db.js";
import { dansEtablissement, etablissementParDefaut } from "../../contexte/etablissement.js";
import { enregistrerEtablissement, oublierEtablissements } from "../../middleware/etablissementMiddleware.js";
import { migrateurPour } from "../../migrations/migrator.js";
import { AnneeUniversitaire, CibleProjetFiliere, FichierProjetFiliere, Filiere, Groupe, JalonProjetFiliere, ProjetFiliere } from "../../models/index.js";
import { purgerProjetsFiliereDesEcoles } from "../../services/taches/periodiques.js";
import { creerEtablissement } from "./helpers/fabriqueEtablissement.js";
import { aLHeureDeLEcole } from "./helpers/heureLocale.js";
import { closeDatabase, createUser, PASSWORD, resetDatabase } from "./helpers/testApp.js";

jest.setTimeout(240000);

const BASE_B = "planner_projets_filiere_b_test";
const HOTE_A = "projets-filiere-a.planner.test";
const HOTE_B = "projets-filiere-b.planner.test";
const BASE = "/api/projets-filiere";
let connexionB, serveur, ecoleA, ecoleB;

const preparer = (ecole) => dansEtablissement(ecole, async () => {
    const admin = await createUser("admin");
    const filiere = await Filiere.create({ code_filiere: "FIC", nom_filiere: "Filière fictive" });
    const annee = await AnneeUniversitaire.create({ libelle: "2030-2031", date_debut: "2030-09-01", date_fin: "2031-08-31" });
    const groupe = await Groupe.create({
        nom_groupe: "TD fictif", niveau: "3A", id_filiere: filiere.id_filiere,
        id_annee: annee.id_annee, annee_scolaire: annee.libelle,
    });
    return { admin, groupe };
});

const connecter = async (hote, { admin, groupe }) => {
    const login = await request(serveur).post("/api/auth/login").set("Host", hote).set("X-Client", "mobile")
        .send({ email: admin.email, password: PASSWORD }).expect(200);
    const jeton = login.body.access_token;
    expect(jeton).toEqual(expect.any(String));
    const demander = (methode, cible, origine = hote) => request(serveur)[methode](cible).set("Host", origine).set("Authorization", `Bearer ${jeton}`);
    return {
        creer: async (garder, jours) => (await demander("post", BASE).send({
            titre: "Projet fictif", nom_projet_annuel: "Groupe d’essai", garder,
            id_annee: groupe.id_annee, id_filiere: groupe.id_filiere, groupes: [groupe.id_groupe],
            jalons: jours.map((date_jalon) => ({ titre: "Étape", date_jalon })),
        }).expect(201)).body,
        detail: (p, origine) => demander("get", `${BASE}/${p.id_projet}`, origine),
        octets: (p) => demander("get", `${BASE}/${p.id_projet}/fichiers/1`).set("Range", "bytes=0-7"),
        deposer: (p, nom) => demander("put", `${BASE}/${p.id_projet}/fichiers/1?nom=${nom}`)
            .set("Content-Type", "application/pdf").send(Buffer.from(`%PDF-1.4\n${nom}\n`)),
    };
};

beforeAll(async () => {
    await resetDatabase({ neuve: true });
    await connexionA.query(`CREATE DATABASE \`${BASE_B}\``);
    const { username, password } = connexionA.config;
    connexionB = new Sequelize(BASE_B, username, password, { ...connexionA.options, logging: false });
    await migrateurPour(connexionB).up();
    ecoleA = etablissementParDefaut();
    ecoleB = creerEtablissement("projets-filiere-b", connexionB);
    enregistrerEtablissement(HOTE_A, ecoleA);
    enregistrerEtablissement(HOTE_B, ecoleB);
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

test("octets cloisonnés et purge au 90e jour dans les deux écoles selon le dernier jalon", async () => {
    const alpha = await connecter(HOTE_A, await preparer(ecoleA));
    const beta = await connecter(HOTE_B, await preparer(ecoleB));
    const a = await alpha.creer(false, ["2030-09-10", "2030-10-01"]);
    const b = await beta.creer(true, ["2030-09-10", "2030-10-01"]);
    const recent = await alpha.creer(false, ["2030-10-15"]);
    const sansJalon = await alpha.creer(false, []);
    const expireB = await beta.creer(false, ["2030-09-25"]);
    expect(a.id_projet).toBe(b.id_projet);
    expect(a.gestion.date_purge).toBe("2030-12-30");
    expect(b.gestion.date_purge).toBeNull();
    await alpha.deposer(a, "Alpha.pdf").expect(200);
    await beta.octets(b).expect(404);
    await beta.deposer(b, "Beta.pdf").expect(200);
    await beta.deposer(expireB, "Ancien-Beta.pdf").expect(200);
    await alpha.detail(a, HOTE_B).expect(401);
    expect((await alpha.detail(a).expect(200)).body.pieces_jointes[0].nom).toBe("Alpha.pdf");
    expect((await beta.detail(b).expect(200)).body.pieces_jointes[0].nom).toBe("Beta.pdf");
    expect((await alpha.octets(a).expect(206)).headers.etag).not.toBe((await beta.octets(b).expect(206)).headers.etag);

    await purgerProjetsFiliereDesEcoles(aLHeureDeLEcole("2030-12-29", "23:59"));
    await alpha.octets(a).expect(206);
    await beta.detail(expireB).expect(404);
    await purgerProjetsFiliereDesEcoles(aLHeureDeLEcole("2030-12-30", "00:00"));
    await alpha.detail(a).expect(404);
    await alpha.octets(a).expect(404);
    await alpha.detail(recent).expect(200);
    await alpha.detail(sansJalon).expect(200);
    await beta.octets(b).expect(206);
    for (const [ecole, p] of [[ecoleA, a], [ecoleB, expireB]]) {
        await dansEtablissement(ecole, async () => {
            for (const modele of [ProjetFiliere, JalonProjetFiliere, CibleProjetFiliere, FichierProjetFiliere]) {
                expect(await modele.count({ where: { id_projet: p.id_projet } })).toBe(0);
            }
        });
    }
});
