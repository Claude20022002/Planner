import { jest } from "@jest/globals";
import { Sequelize } from "sequelize";
import request from "supertest";
import app from "../../app.js";
import sequelize from "../../config/db.js";
import { closeDatabase, PASSWORD, resetDatabase } from "./helpers/testApp.js";
import { creerClasseCours } from "./helpers/classeCours.js";
import { MODE_NATIF } from "./helpers/modesCours.js";
import { creerPdf } from "../helpers/supports.js";
import { creerEtablissement } from "./helpers/fabriqueEtablissement.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { Campus, ConfigurationEtablissement, DocumentBibliotheque, SupportCours } from "../../models/index.js";
import { migrateurPour } from "../../migrations/migrator.js";
import { dansEtablissement, etablissementParDefaut } from "../../contexte/etablissement.js";
import { enregistrerEtablissement, oublierEtablissements } from "../../middleware/etablissementMiddleware.js";

/**
 * Chemin natif des supports à deux écoles (BIB-07a, plan § 7 et § 8) : deux bases (D-01), un seul
 * seau. Les numéros de classe et de support coïncident entre les écoles, et un même uid est posé
 * dans les deux sur des fichiers différents : chaque école ne lit, ne signe et ne retire que le sien.
 */

jest.setTimeout(300000);

const HOTE_A = "cours-a.planner.test";
const HOTE_B = "cours-b.planner.test";
const BASE_B = "hestim_test_cours_natif_b";
const PDF_A = creerPdf([["Support de A"]]);
const PDF_B = creerPdf([["Support de B, plus long"]]);
const mode = MODE_NATIF;
let connexionB, ecoleB, serveur;
const ecoles = {};

const dansA = (fn) => dansEtablissement(etablissementParDefaut(), fn);
const dansB = (fn) => dansEtablissement(ecoleB, fn);

const cookie = (reponse, nom) => {
    const brut = (reponse.headers["set-cookie"] || []).find((c) => c.startsWith(`${nom}=`));
    return brut ? decodeURIComponent(brut.split(";")[0].slice(nom.length + 1)) : null;
};

const connecter = async (hote, user) => {
    const agent = request.agent(serveur);
    const reponse = await agent.post("/api/auth/login").set("Host", hote).send({ email: user.email, password: PASSWORD });
    if (reponse.status !== 200) throw new Error(`Connexion impossible sur ${hote} : ${reponse.status}`);
    const csrf = cookie(reponse, "csrf_token");
    return {
        get: (url) => agent.get(url).set("Host", hote),
        send: (methode, url, corps = {}) => agent[methode](url).set("Host", hote).set("X-CSRF-Token", csrf).send(corps),
        deposer: (url, contenu) => agent.post(url).set("Host", hote).set("X-CSRF-Token", csrf).field("title", "Support").attach("file", contenu, { filename: "s.pdf", contentType: "application/pdf" }),
    };
};

beforeAll(async () => {
    mode.installer();
    serveur = app.listen(0);
    await resetDatabase();
    await sequelize.query(`DROP DATABASE IF EXISTS \`${BASE_B}\``);
    await sequelize.query(`CREATE DATABASE \`${BASE_B}\``);
    const { username, password } = sequelize.config;
    connexionB = new Sequelize(BASE_B, username, password, { ...sequelize.options, logging: false });
    await migrateurPour(connexionB).up();
    ecoleB = creerEtablissement("b", connexionB);
    await dansB(async () => {
        await Campus.bulkCreate(await dansA(() => Campus.findAll({ raw: true })));
        await ConfigurationEtablissement.update({ bibliotheque_active: true }, { where: { id: 1 } });
    });
    enregistrerEtablissement(HOTE_A, etablissementParDefaut());
    enregistrerEtablissement(HOTE_B, ecoleB);
    for (const [nom, dans, hote] of [["A", dansA, HOTE_A], ["B", dansB, HOTE_B]]) {
        const classe = await dans(() => creerClasseCours());
        ecoles[nom] = { classe, prof: await connecter(hote, classe.prof), etudiant: await connecter(hote, classe.etuTd1), dans };
    }
});

afterAll(async () => {
    expect(mode.studylib).toEqual([]);
    mode.retirer();
    oublierEtablissements();
    await new Promise((fin) => serveur.close(fin));
    await sequelize.query(`DROP DATABASE IF EXISTS \`${BASE_B}\``);
    await connexionB?.close();
    await closeDatabase();
});

beforeEach(() => resetRateLimiters());

test("mêmes numéros de classe dans les deux écoles : chaque dépôt va dans sa base et sous son préfixe", async () => {
    expect(ecoles.A.classe.base).toBe(ecoles.B.classe.base);
    const a = await ecoles.A.prof.deposer(`${ecoles.A.classe.base}/fichiers`, PDF_A);
    const b = await ecoles.B.prof.deposer(`${ecoles.B.classe.base}/fichiers`, PDF_B);
    expect([a.status, b.status]).toEqual([201, 201]);
    expect(a.body.id_support).toBe(b.body.id_support);
    expect(a.body.taille).toBe(PDF_A.length);
    expect(b.body.taille).toBe(PDF_B.length);

    const docA = await dansA(() => DocumentBibliotheque.findOne({ where: { uid: a.body.id_document } }));
    const docB = await dansB(() => DocumentBibliotheque.findOne({ where: { uid: b.body.id_document } }));
    expect(docA.cle_fichier.startsWith(`ecoles/${etablissementParDefaut().nom}/`)).toBe(true);
    expect(docB.cle_fichier.startsWith("ecoles/b/")).toBe(true);
    expect(await dansB(() => DocumentBibliotheque.count({ where: { uid: a.body.id_document } }))).toBe(0);

    // Le même numéro de support ouvre, dans chaque école, son propre fichier
    const lienA = new URL((await ecoles.A.etudiant.get(`/api/supports-cours/${a.body.id_support}/ouvrir`)).body.url);
    const lienB = new URL((await ecoles.B.etudiant.get(`/api/supports-cours/${b.body.id_support}/ouvrir`)).body.url);
    expect(lienA.pathname).toBe(`/planner/${docA.cle_fichier}`);
    expect(lienB.pathname).toBe(`/planner/${docB.cle_fichier}`);
});

test("un support de A absent de B : 404 dans B, sans lien ni retrait", async () => {
    const a = await ecoles.A.prof.deposer(`${ecoles.A.classe.base}/fichiers`, PDF_A);
    mode.releverAppels();
    expect((await ecoles.B.etudiant.get(`/api/supports-cours/${a.body.id_support}/ouvrir`)).status).toBe(404);
    expect((await ecoles.B.prof.send("delete", `/api/supports-cours/${a.body.id_support}`)).status).toBe(404);
    expect((await ecoles.B.prof.send("post", `/api/supports-cours/${a.body.id_support}/publier`)).status).toBe(404);
    expect(mode.releverAppels()).toBe(0);
    expect(await dansA(() => SupportCours.count({ where: { id_support: a.body.id_support } }))).toBe(1);
});

test("dépôt visant une classe ou une section propre à A : 404 dans B, même si la visibilité est invalide", async () => {
    const classe = await dansA(() => creerClasseCours());
    const profA = await connecter(HOTE_A, classe.prof);
    const section = await profA.send("post", `${classe.base}/sections`, { titre: "Supports" });
    expect(section.status).toBe(201);
    const avantA = await dansA(() => SupportCours.count());
    const avantB = await dansB(() => SupportCours.count());
    const objets = mode.s3.objets.size;
    mode.releverAppels();

    for (const cible of [classe.base, `/api/sections-cours/${section.body.id_section}`]) {
        for (const valeur of ["false", "invalide"]) {
            const res = await ecoles.B.prof.deposer(`${cible}/fichiers?visible=${valeur}`, PDF_B);
            expect(res.status).toBe(404);
        }
    }
    expect(await dansA(() => SupportCours.count())).toBe(avantA);
    expect(await dansB(() => SupportCours.count())).toBe(avantB);
    expect(mode.s3.objets.size).toBe(objets);
    expect(mode.releverAppels()).toBe(0);
});

test("un uid de A référencé ou posé dans B ne mène jamais au fichier de A", async () => {
    const a = await ecoles.A.prof.deposer(`${ecoles.A.classe.base}/fichiers`, PDF_A);
    const docA = await dansA(() => DocumentBibliotheque.findOne({ where: { uid: a.body.id_document } }));
    const b = await ecoles.B.prof.deposer(`${ecoles.B.classe.base}/fichiers`, PDF_B);

    // Un support de B qui cite l'uid de A : B n'a pas ce document, introuvable
    await dansB(() => SupportCours.update({ id_document: docA.uid }, { where: { id_support: b.body.id_support } }));
    expect((await ecoles.B.prof.get(`/api/supports-cours/${b.body.id_support}/ouvrir`)).status).toBe(404);
    expect((await ecoles.B.prof.send("post", `${ecoles.B.classe.base}/bibliotheque`, { id_document: docA.uid })).status).toBe(404);

    // Le même uid posé dans B sur le fichier de B : B signe sa propre clé
    await dansB(() => DocumentBibliotheque.update({ uid: docA.uid }, { where: { uid: b.body.id_document } }));
    const lien = new URL((await ecoles.B.prof.get(`/api/supports-cours/${b.body.id_support}/ouvrir`)).body.url);
    expect(lien.pathname.startsWith("/planner/ecoles/b/bibliotheque/")).toBe(true);
    expect(lien.pathname).not.toBe(`/planner/${docA.cle_fichier}`);
});
