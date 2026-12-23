// STA-05 : mêmes identifiants de convention dans deux écoles, sans fuite de remise ni de fil.
import { jest } from "@jest/globals";
import { Sequelize } from "sequelize";
import request from "supertest";
import app from "../../app.js";
import connexion from "../../config/db.js";
import { dansEtablissement, etablissementParDefaut } from "../../contexte/etablissement.js";
import { enregistrerEtablissement, oublierEtablissements } from "../../middleware/etablissementMiddleware.js";
import { migrateurPour } from "../../migrations/migrator.js";
import { Appartenir, Campus, FichierRemiseStage, Filiere, Groupe, MessageStage, RemiseStage } from "../../models/index.js";
import { creerEtablissement } from "./helpers/fabriqueEtablissement.js";
import { closeDatabase, createUser, PASSWORD, resetDatabase } from "./helpers/testApp.js";

jest.setTimeout(180000);
const BASE_B = "planner_mon_stage_b_test";
const HOTE_A = "stage-a.planner.test";
const HOTE_B = "stage-b.planner.test";
const PDF = Buffer.from("%PDF-1.4\nRapport fictif\n");
const jour = (decalage) => new Date(Date.now() + decalage * 864e5).toISOString().slice(0, 10);
let connexionB, ecoleB, serveur, alpha, beta;

const peupler = (ecole) => dansEtablissement(ecole, async () => {
    await Campus.bulkCreate([{ code: "N", nom: "Campus Nord" }]);
    const admin = await createUser("admin");
    const etudiant = await createUser("etudiant");
    const filiere = await Filiere.create({ code_filiere: "STA", nom_filiere: "Filière fictive" });
    const groupe = await Groupe.create({
        nom_groupe: "TD fictif", niveau: "3A", id_filiere: filiere.id_filiere, annee_scolaire: "2026-2027",
    });
    await Appartenir.create({ id_groupe: groupe.id_groupe, id_user_etudiant: etudiant.id_user });
    return { admin, etudiant };
});

const connecter = async (hote, compte) => {
    const r = await request(serveur).post("/api/auth/login").set("Host", hote).set("X-Client", "mobile")
        .send({ email: compte.email, password: PASSWORD }).expect(200);
    return (methode, url) => request(serveur)[methode](url).set("Host", hote).set("Authorization", `Bearer ${r.body.access_token}`);
};

const contexte = async (ecole, hote) => {
    const { admin, etudiant } = await peupler(ecole);
    return { admin: await connecter(hote, admin), etudiant: await connecter(hote, etudiant) };
};

const signer = async (école) => {
    const creee = await école.etudiant("post", "/api/conventions-stage").send({
        entreprise: "Atelier Fictif", ville: "Rabat", poste: "Développeur",
        missions: "Maintenance d'une plateforme de planning, du back-office à l'API et à ses tests.",
        date_debut: jour(-5), date_fin: jour(20), tuteur: { nom: "Nadia Alaoui" },
    }).expect(201);
    await école.etudiant("post", `/api/conventions-stage/${creee.body.id}/depot`).expect(200);
    await école.admin("post", `/api/conventions-stage/${creee.body.id}/signature`).expect(200);
    return creee.body.id;
};

beforeAll(async () => {
    await resetDatabase({ neuve: true });
    await connexion.query(`CREATE DATABASE \`${BASE_B}\``);
    const { username, password } = connexion.config;
    connexionB = new Sequelize(BASE_B, username, password, { ...connexion.options, logging: false });
    await migrateurPour(connexionB).up();
    ecoleB = creerEtablissement("stage-b", connexionB);
    enregistrerEtablissement(HOTE_A, etablissementParDefaut());
    enregistrerEtablissement(HOTE_B, ecoleB);
    serveur = app.listen(0);
    alpha = await contexte(etablissementParDefaut(), HOTE_A);
    beta = await contexte(ecoleB, HOTE_B);
});

afterAll(async () => {
    oublierEtablissements();
    if (serveur) await new Promise((fin) => serveur.close(fin));
    if (connexionB) {
        await connexionB.close();
        await connexion.query(`DROP DATABASE \`${BASE_B}\``);
    }
    await closeDatabase();
});

test("un dépôt et un message restent dans l’école de la session, même identifiant", async () => {
    const idA = await signer(alpha);
    const idB = await signer(beta);
    expect(idA).toBe(idB);
    await alpha.etudiant("put", `/api/conventions-stage/${idA}/remises/rapport/fichier`)
        .set("If-None-Match", "*").set("Content-Type", "application/pdf").set("X-Nom-Fichier", "RapportA.pdf").send(PDF).expect(200);
    await alpha.etudiant("post", `/api/conventions-stage/${idA}/messages`)
        .send({ texte: "Message école A", cle_client: "msg-ecole-a1" }).expect(201);
    const ficheB = await beta.etudiant("get", `/api/conventions-stage/${idB}/mon-stage`).expect(200);
    expect(ficheB.body.remises[0].etat).toBe("a_rendre");
    expect((await beta.etudiant("get", `/api/conventions-stage/${idB}/messages`).expect(200)).body.total).toBe(0);
    await dansEtablissement(ecoleB, async () => {
        expect(await RemiseStage.count()).toBe(0);
        expect(await FichierRemiseStage.count()).toBe(0);
        expect(await MessageStage.count()).toBe(0);
    });
});
