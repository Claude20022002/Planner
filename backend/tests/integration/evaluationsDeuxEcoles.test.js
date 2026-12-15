// Même identifiants en base, instantanés et sessions isolés entre deux établissements.
import { jest } from "@jest/globals";
import { Sequelize } from "sequelize";
import request from "supertest";
import app from "../../app.js";
import connexionA from "../../config/db.js";
import { dansEtablissement, etablissementParDefaut } from "../../contexte/etablissement.js";
import { enregistrerEtablissement, oublierEtablissements } from "../../middleware/etablissementMiddleware.js";
import { migrateurPour } from "../../migrations/migrator.js";
import { ContexteEvaluation, MaquetteEvaluation, InscriptionEvaluation, PublicationEvaluation, ResultatEvaluation } from "../../models/index.js";
import { API_EVALUATIONS, compteEvaluation, referentielEvaluation } from "./helpers/evaluations.js";
import { creerEtablissement } from "./helpers/fabriqueEtablissement.js";
import { closeDatabase, PASSWORD, resetDatabase } from "./helpers/testApp.js";

jest.setTimeout(240000);
const BASE_B = "planner_evaluations_b_test";
const HOTE_A = "evaluation-a.planner.test";
const HOTE_B = "evaluation-b.planner.test";
let connexionB, serveur, ecoleA, ecoleB;

beforeAll(async () => {
    await resetDatabase({ neuve: true });
    await connexionA.query("DROP DATABASE IF EXISTS " + BASE_B);
    await connexionA.query("CREATE DATABASE " + BASE_B);
    const { username, password } = connexionA.config;
    connexionB = new Sequelize(BASE_B, username, password, { ...connexionA.options, logging: false });
    await migrateurPour(connexionB).up();
    ecoleA = etablissementParDefaut();
    ecoleB = creerEtablissement("evaluation-b", connexionB);
    enregistrerEtablissement(HOTE_A, ecoleA);
    enregistrerEtablissement(HOTE_B, ecoleB);
    serveur = app.listen(0);
});

afterAll(async () => {
    oublierEtablissements();
    if (serveur) await new Promise((fin) => serveur.close(fin));
    if (connexionB) {
        await connexionB.close();
        await connexionA.query("DROP DATABASE " + BASE_B);
    }
    await closeDatabase();
});

function preparer(ecole, moyenne) {
    return dansEtablissement(ecole, async () => {
        const { contexte: coordonnees, td } = await referentielEvaluation();
        const etudiant = await compteEvaluation("etudiant");
        const jury = await compteEvaluation("direction");
        const contexte = await ContexteEvaluation.create(coordonnees);
        const id_contexte = contexte.id_contexte;
        const maquette = await MaquetteEvaluation.create({ id_contexte, echelle: 20, version: 1, regles: { seuil_module: 10 } });
        const inscription = await InscriptionEvaluation.create({
            id_contexte, id_etudiant: etudiant.id_user, groupes: [td.id_groupe],
        });
        const maintenant = new Date();
        const publication = await PublicationEvaluation.create({
            id_contexte, id_maquette: maquette.id_maquette, revision: 1, delibere_par: jury.id_user, delibere_le: maintenant,
            publie_par: jury.id_user, publie_le: maintenant,
        });
        await ResultatEvaluation.create({
            id_contexte, id_etudiant: etudiant.id_user, id_inscription: inscription.id_inscription,
            id_publication: publication.id_publication, moyenne_semestre: moyenne,
            lignes_modules: [{ id_module: 1, libelle: "Module fictif", moyenne, etat: "valide", credits_acquis: "3" }],
            credits_acquis: "3", decision: "valide",
        });
        await contexte.update({ id_publication_active: publication.id_publication, etat: "publie" });
        return { id_contexte, etudiant };
    });
}

async function connecter(hote, donnees) {
    const { body } = await request(serveur).post("/api/auth/login").set("Host", hote).set("X-Client", "mobile")
        .send({ email: donnees.etudiant.email, password: PASSWORD }).expect(200);
    return (origine = hote) => request(serveur).get(`${API_EVALUATIONS}/mes-publications/${donnees.id_contexte}`)
        .set("Host", origine).set("Authorization", `Bearer ${body.access_token}`);
}

test("l'étudiant obtient seulement l'instantané de la base de son école", async () => {
    const alpha = await preparer(ecoleA, "11.00");
    const beta = await preparer(ecoleB, "17.00");
    expect(alpha.id_contexte).toBe(beta.id_contexte);
    expect(alpha.etudiant.id_user).toBe(beta.etudiant.id_user);
    const lireAlpha = await connecter(HOTE_A, alpha);
    const lireBeta = await connecter(HOTE_B, beta);
    await lireAlpha(HOTE_B).expect(401);
    await lireBeta(HOTE_A).expect(401);
    expect((await lireAlpha().expect(200)).body.moyenne_semestre).toBe("11.00");
    expect((await lireBeta().expect(200)).body.moyenne_semestre).toBe("17.00");
});
