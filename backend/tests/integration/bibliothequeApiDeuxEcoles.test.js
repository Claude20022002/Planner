import { jest } from "@jest/globals";
import { Sequelize } from "sequelize";
import request from "supertest";
import app from "../../app.js";
import sequelize from "../../config/db.js";
import { closeDatabase, createUser, PASSWORD, resetDatabase } from "./helpers/testApp.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { ConfigurationEtablissement, Cours, DocumentBibliotheque, Filiere, NoteDocument, TelechargementDocument } from "../../models/index.js";
import { creerEtablissement } from "./helpers/fabriqueEtablissement.js";
import { migrateurPour } from "../../migrations/migrator.js";
import { dansEtablissement, etablissementParDefaut } from "../../contexte/etablissement.js";
import { enregistrerEtablissement, oublierEtablissements } from "../../middleware/etablissementMiddleware.js";
import { configurerS3DeTest, installerFauxS3 } from "../helpers/fauxS3.js";

/**
 * BIB-06, contrat docs/api/bibliotheque.md : le test à deux écoles, sur **chaque route**. Deux bases
 * (D-01) et un seul seau ; l'école B ne lit, ne signe, ne modère, ne note ni ne retire rien de
 * l'école A : 404 partout où un document est en cause, jamais 403 (PLA-04).
 */

jest.setTimeout(180000);

const HOTE_A = "bib-a.planner.test";
const HOTE_B = "bib-b.planner.test";
const BASE_B = "hestim_test_bib_api_b";
const PDF = Buffer.from("%PDF-1.7\nsupport de test\n");

let ecoleB;
let connexionB;
let serveur;
let faux;
let retirerConfiguration;
const dansA = (fn) => dansEtablissement(etablissementParDefaut(), fn);
const dansB = (fn) => dansEtablissement(ecoleB, fn);
const comptes = {};
const coursDe = {};

const cookie = (reponse, nom) => {
    const brut = (reponse.headers["set-cookie"] || []).find((c) => c.startsWith(`${nom}=`));
    return brut ? decodeURIComponent(brut.split(";")[0].slice(nom.length + 1)) : null;
};

/** Client connecté à l'école de l'hôte donné (cookies de session et jeton CSRF). */
const connecter = async (hote, user) => {
    const agent = request.agent(serveur);
    const reponse = await agent.post("/api/auth/login").set("Host", hote).send({ email: user.email, password: PASSWORD });
    if (reponse.status !== 200) throw new Error(`Connexion impossible sur ${hote} : ${reponse.status} ${JSON.stringify(reponse.body)}`);
    const csrf = cookie(reponse, "csrf_token");
    const client = {
        hote,
        agent,
        csrf,
        get: (url) => agent.get(url).set("Host", hote),
        send: (methode, url, corps = {}) => agent[methode](url).set("Host", hote).set("X-CSRF-Token", csrf).send(corps),
        supprimer: (url) => agent.delete(url).set("Host", hote).set("X-CSRF-Token", csrf),
        deposer: (titre, idCours) =>
            agent
                .post(`/api/bibliotheque/documents?${new URLSearchParams({ nom: "cours.pdf", titre, type: "cours", id_cours: String(idCours) })}`)
                .set("Host", hote)
                .set("X-CSRF-Token", csrf)
                .set("Content-Type", "application/pdf")
                .send(PDF),
    };
    return client;
};

const creerCours = async (code, libelle) => {
    const filiere = await Filiere.create({ code_filiere: code, nom_filiere: libelle });
    return Cours.create({ code_cours: `${code}-101`, nom_cours: libelle, niveau: "1A", volume_horaire: 20, type_cours: "CM", semestre: "S1", id_filiere: filiere.id_filiere });
};

beforeAll(async () => {
    retirerConfiguration = configurerS3DeTest();
    serveur = app.listen(0);
    await resetDatabase();
    await sequelize.query(`DROP DATABASE IF EXISTS \`${BASE_B}\``);
    await sequelize.query(`CREATE DATABASE \`${BASE_B}\``);
    const { username, password } = sequelize.config;
    connexionB = new Sequelize(BASE_B, username, password, { ...sequelize.options, logging: false });
    await migrateurPour(connexionB).up();

    ecoleB = creerEtablissement("b", connexionB);
    // resetDatabase ouvre la Bibliothèque dans A seulement. Les migrations la laissent fermée dans B.
    await dansB(() => ConfigurationEtablissement.update({ bibliotheque_active: true }, { where: { id: 1 } }));
    enregistrerEtablissement(HOTE_A, etablissementParDefaut());
    enregistrerEtablissement(HOTE_B, ecoleB);

    for (const [ecole, dans, hote] of [["A", dansA, HOTE_A], ["B", dansB, HOTE_B]]) {
        const users = {
            enseignant: await dans(() => createUser("enseignant")),
            etudiant: await dans(() => createUser("etudiant")),
            admin: await dans(() => createUser("admin")),
        };
        coursDe[ecole] = await dans(() => creerCours(`BIB${ecole}`, `Filière de ${ecole}`));
        comptes[ecole] = {
            enseignant: await connecter(hote, users.enseignant),
            etudiant: await connecter(hote, users.etudiant),
            admin: await connecter(hote, users.admin),
            idEtudiant: users.etudiant.id_user,
        };
    }
}, 300000);

afterAll(async () => {
    retirerConfiguration();
    oublierEtablissements();
    await new Promise((fin) => serveur.close(fin));
    await sequelize.query(`DROP DATABASE IF EXISTS \`${BASE_B}\``);
    await connexionB?.close();
    await closeDatabase();
});

beforeEach(async () => {
    faux = installerFauxS3();
    await resetRateLimiters();
    for (const dans of [dansA, dansB]) await dans(() => DocumentBibliotheque.destroy({ where: {} }));
});

afterEach(() => faux?.retirer());

test("la Bibliothèque fermée dans B reste ouverte dans A", async () => {
    const liste = "/api/bibliotheque/documents";
    const statutAAvant = (await comptes.A.etudiant.get(liste)).status;
    await dansB(() => ConfigurationEtablissement.update({ bibliotheque_active: false }, { where: { id: 1 } }));
    try {
        expect(statutAAvant).toBe(200);
        expect((await comptes.B.etudiant.get(liste)).status).toBe(503);
        expect((await comptes.A.etudiant.get(liste)).status).toBe(200);
    } finally {
        await dansB(() => ConfigurationEtablissement.update({ bibliotheque_active: true }, { where: { id: 1 } }));
    }
});

describe("dépôt et liste", () => {
    test("chaque école écrit dans sa base et sous son préfixe ; aucune liste ne voit l'autre", async () => {
        const a = await comptes.A.enseignant.deposer("Support de A", coursDe.A.id_cours);
        const b = await comptes.B.enseignant.deposer("Support de B", coursDe.B.id_cours);
        expect(a.status).toBe(201);
        expect(b.status).toBe(201);

        expect(faux.objets.has(`planner/ecoles/defaut/bibliotheque/${a.body.uid}`)).toBe(true);
        expect(faux.objets.has(`planner/ecoles/b/bibliotheque/${b.body.uid}`)).toBe(true);
        expect(await dansA(() => DocumentBibliotheque.count())).toBe(1);
        expect(await dansB(() => DocumentBibliotheque.count())).toBe(1);

        expect((await comptes.A.etudiant.get("/api/bibliotheque/documents")).body.data.map((d) => d.titre)).toEqual(["Support de A"]);
        expect((await comptes.B.etudiant.get("/api/bibliotheque/documents")).body.data.map((d) => d.titre)).toEqual(["Support de B"]);

        // Les deux bases numérotent leurs cours de la même façon : on vise un cours qui n'existe
        // que dans A (le second), dont l'identifiant n'a pas d'équivalent dans B
        const coursPriveA = await dansA(() => creerCours("PRIVEA", "Filière privée de A"));
        expect((await comptes.B.enseignant.deposer("Cours de l'autre école", coursPriveA.id_cours)).status).toBe(400);
        expect(await dansB(() => DocumentBibliotheque.count())).toBe(1);
    });
});

describe("les routes d'un document, depuis l'autre école", () => {
    let documentA;

    beforeEach(async () => {
        documentA = (await comptes.A.enseignant.deposer("Support de A", coursDe.A.id_cours)).body;
        expect(documentA.uid).toBeTruthy();
    });

    test("détail : 404", async () => {
        expect((await comptes.B.etudiant.get(`/api/bibliotheque/documents/${documentA.uid}`)).status).toBe(404);
        expect((await comptes.A.etudiant.get(`/api/bibliotheque/documents/${documentA.uid}`)).status).toBe(200);
    });

    test("téléchargement : 404, rien n'est noté dans B ni compté dans A", async () => {
        expect((await comptes.B.etudiant.get(`/api/bibliotheque/documents/${documentA.uid}/telechargement`)).status).toBe(404);
        expect(await dansB(() => TelechargementDocument.count())).toBe(0);
        expect((await dansA(() => DocumentBibliotheque.findOne({ where: { uid: documentA.uid } }))).telechargements).toBe(0);
    });

    test("mes dépôts : B ne voit que les siens", async () => {
        expect((await comptes.B.enseignant.get("/api/bibliotheque/mes-depots")).body.data).toEqual([]);
        expect((await comptes.A.enseignant.get("/api/bibliotheque/mes-depots")).body.data.map((d) => d.titre)).toEqual(["Support de A"]);
    });

    test("modération : la file de B reste vide, la décision sur le document de A est 404", async () => {
        const attenteA = (await comptes.A.etudiant.deposer("Dépôt de A", coursDe.A.id_cours)).body;
        expect((await comptes.B.enseignant.get("/api/bibliotheque/moderation")).body.data).toEqual([]);

        expect((await comptes.B.enseignant.send("post", `/api/bibliotheque/documents/${attenteA.uid}/moderation`, { decision: "publier" })).status).toBe(404);
        expect((await comptes.A.enseignant.get("/api/bibliotheque/moderation")).body.data.map((d) => d.titre)).toEqual(["Dépôt de A"]);
        expect((await dansA(() => DocumentBibliotheque.findOne({ where: { uid: attenteA.uid } }))).statut).toBe("en_attente");
    });

    test("note : 404, aucune note n'est écrite dans B", async () => {
        expect((await comptes.B.etudiant.send("put", `/api/bibliotheque/documents/${documentA.uid}/note`, { note: 5 })).status).toBe(404);
        expect(await dansB(() => NoteDocument.count())).toBe(0);
        expect((await dansA(() => DocumentBibliotheque.findOne({ where: { uid: documentA.uid } }))).nombre_notes).toBe(0);
    });

    test("retrait : 404, ni la ligne ni le fichier de A ne bougent", async () => {
        expect((await comptes.B.admin.supprimer(`/api/bibliotheque/documents/${documentA.uid}`)).status).toBe(404);
        expect(await dansA(() => DocumentBibliotheque.count())).toBe(1);
        expect(faux.objets.has(`planner/ecoles/defaut/bibliotheque/${documentA.uid}`)).toBe(true);
    });
});

describe("un dépôt d'étudiant de B ne remonte jamais dans A", () => {
    test("la file de A ne le contient pas, et A ne peut rien en décider", async () => {
        const attenteB = (await comptes.B.etudiant.deposer("Dépôt de B", coursDe.B.id_cours)).body;
        expect((await comptes.A.enseignant.get("/api/bibliotheque/moderation")).body.data).toEqual([]);
        expect((await comptes.A.enseignant.send("post", `/api/bibliotheque/documents/${attenteB.uid}/moderation`, { decision: "publier" })).status).toBe(404);
        expect((await dansB(() => DocumentBibliotheque.findOne({ where: { uid: attenteB.uid } }))).statut).toBe("en_attente");
        expect(await dansA(() => DocumentBibliotheque.count())).toBe(0);
    });
});
