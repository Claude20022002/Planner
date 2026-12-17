// Filtre des publications étudiantes par année scolaire et par semestre.
import { jest } from "@jest/globals";
import { Sequelize } from "sequelize";
import request from "supertest";
import app from "../../app.js";
import connexionA from "../../config/db.js";
import { dansEtablissement } from "../../contexte/etablissement.js";
import { enregistrerEtablissement, oublierEtablissements } from "../../middleware/etablissementMiddleware.js";
import { migrateurPour } from "../../migrations/migrator.js";
import {
    ContexteEvaluation, InscriptionEvaluation, MaquetteEvaluation, Periode, PublicationEvaluation, ResultatEvaluation,
} from "../../models/index.js";
import { API_EVALUATIONS, compteEvaluation, referentielEvaluation } from "./helpers/evaluations.js";
import { creerEtablissement } from "./helpers/fabriqueEtablissement.js";
import { closeDatabase, loginAs, PASSWORD, resetDatabase } from "./helpers/testApp.js";

jest.setTimeout(240000);
const BASE_B = "planner_filtre_publications_b_test";
const HOTE_B = "filtre-b.planner.test";
const ANNEE_A = { libelle: "2030-2031", debut: "2030-09-01", fin: "2031-08-31", finS1: "2031-01-31" };
const ANNEE_B = { libelle: "2032-2033", debut: "2032-09-01", fin: "2033-08-31", finS1: "2033-01-31" };
let connexionB, ecoleB, annee, periodeS2, session, autreSession, jetonB;

beforeAll(async () => {
    await resetDatabase();
    await connexionA.query("DROP DATABASE IF EXISTS " + BASE_B);
    await connexionA.query("CREATE DATABASE " + BASE_B);
    const { username, password } = connexionA.config;
    connexionB = new Sequelize(BASE_B, username, password, { ...connexionA.options, logging: false });
    await migrateurPour(connexionB).up();
    ecoleB = creerEtablissement("filtre-b", connexionB);
    enregistrerEtablissement(HOTE_B, ecoleB);
    const courante = await referentielEvaluation("-A", ANNEE_A);
    const autreAnnee = await referentielEvaluation("-B", ANNEE_B);
    annee = courante.contexte.id_annee;
    periodeS2 = await Periode.create({
        id_annee: annee, code: "S2", date_debut: "2031-02-01", date_fin: "2031-06-30", nb_semaines: 16,
    });
    const etudiant = await compteEvaluation("etudiant");
    const autre = await compteEvaluation("etudiant");
    const jury = await compteEvaluation("direction");
    await publier(courante.contexte, etudiant, jury, "11.00");
    await publier({ ...courante.contexte, id_periode: periodeS2.id_periode }, etudiant, jury, "12.00");
    await publier(autreAnnee.contexte, etudiant, jury, "13.00");
    session = await loginAs(etudiant);
    autreSession = await loginAs(autre);
    jetonB = await jetonEcoleB(await dansEtablissement(ecoleB, () => compteEvaluation("etudiant")));
});

afterAll(async () => {
    oublierEtablissements();
    if (connexionB) {
        await connexionB.close();
        await connexionA.query("DROP DATABASE IF EXISTS " + BASE_B);
    }
    await closeDatabase();
});

async function publier(contexte, etudiant, jury, moyenne) {
    const ctx = await ContexteEvaluation.create(contexte);
    const maquette = await MaquetteEvaluation.create({
        id_contexte: ctx.id_contexte, echelle: 20, version: 1, regles: { seuil_module: 10 },
    });
    const inscription = await InscriptionEvaluation.create({
        id_contexte: ctx.id_contexte, id_etudiant: etudiant.id_user, groupes: [],
    });
    const maintenant = new Date();
    const publication = await PublicationEvaluation.create({
        id_contexte: ctx.id_contexte, id_maquette: maquette.id_maquette, revision: 1,
        delibere_par: jury.id_user, delibere_le: maintenant, publie_par: jury.id_user, publie_le: maintenant,
    });
    await ResultatEvaluation.create({
        id_contexte: ctx.id_contexte, id_etudiant: etudiant.id_user, id_inscription: inscription.id_inscription,
        id_publication: publication.id_publication, moyenne_semestre: moyenne,
        lignes_modules: [{ id_module: 1, libelle: "Module fictif", moyenne, etat: "valide", credits_acquis: "3" }],
        credits_acquis: "3", decision: "valide",
    });
    await ctx.update({ id_publication_active: publication.id_publication, etat: "publie" });
    return ctx;
}

function lire(client, requete) {
    return client.get(`${API_EVALUATIONS}/mes-publications${requete}`);
}

async function jetonEcoleB(compte) {
    const { body } = await request(app).post("/api/auth/login").set("Host", HOTE_B).set("X-Client", "mobile")
        .send({ email: compte.email, password: PASSWORD }).expect(200);
    return body.access_token;
}

function lireEcoleB(requete) {
    return request(app).get(`${API_EVALUATIONS}/mes-publications${requete}`)
        .set("Host", HOTE_B).set("Authorization", "Bearer " + jetonB);
}

test("l'année seule garde les deux semestres de cette année", async () => {
    const { body } = await lire(session, `?annee=${annee}`).expect(200);
    expect(body.total).toBe(2);
    expect(body.publications.map((p) => p.moyenne_semestre).sort()).toEqual(["11.00", "12.00"]);
    expect(body.publications.every((p) => p.id_annee === annee)).toBe(true);
});

test("l'année et le semestre ne gardent que ce semestre", async () => {
    const { body } = await lire(session, `?annee=${annee}&periode=${periodeS2.id_periode}`).expect(200);
    expect(body).toMatchObject({
        total: 1, publications: [{ id_annee: annee, id_periode: periodeS2.id_periode, moyenne_semestre: "12.00" }],
    });
});

test("une période qui n'est pas un entier positif répond 400", async () => {
    for (const requete of ["?periode=abc", "?annee=0", "?annee=99999999999"]) {
        const { body } = await lire(session, requete).expect(400);
        expect(body.code).toBe("FILTRE_INVALIDE");
    }
});

test("un autre étudiant et une autre école ne reçoivent rien", async () => {
    expect((await lire(autreSession, `?annee=${annee}`).expect(200)).body).toMatchObject({ publications: [], total: 0 });
    const { body } = await lireEcoleB(`?annee=${annee}`).expect(200);
    expect(body).toMatchObject({ publications: [], total: 0 });
    expect(JSON.stringify(body)).not.toContain("11.00");
});
