// Contrat HTTP, droits ADM-01, migration 0114 et isolation des liens entre deux écoles.
import { jest } from "@jest/globals";
import { Sequelize } from "sequelize";
import request from "supertest";
import app from "../../app.js";
import sequelize from "../../config/db.js";
import { ConfigurationEtablissement, LienBibliotheque, RoleCompte } from "../../models/index.js";
import { creerEtablissement } from "./helpers/fabriqueEtablissement.js";
import { closeDatabase, createUser, resetDatabase, PASSWORD } from "./helpers/testApp.js";
import { enregistrerEtablissement, oublierEtablissements } from "../../middleware/etablissementMiddleware.js";
import { dansEtablissement, etablissementParDefaut } from "../../contexte/etablissement.js";
import { oublierIdentite } from "../../services/etablissement/identite.js";
import { migrateurPour } from "../../migrations/migrator.js";
import { up, down } from "../../migrations/0114-liens-bibliotheque.js";

jest.setTimeout(180000);

const HOTE_A = "liens-a.planner.test";
const HOTE_B = "liens-b.planner.test";
const BASE_B = "hestim_liens_s3_b_test";
const LECTURE = "/api/bibliotheque/liens";
const GESTION = "/api/bibliotheque/gestion/liens";
const donnee = (titre, public_vise = "tous") => ({ titre, adresse: "https://ressources.example.test/a?g=public", public_vise });
const dansA = (fn) => dansEtablissement(etablissementParDefaut(), fn);
let serveur;
let connexionB;
let ecoleB;
let chef;
let autreChef;
let direction;
let enseignant;
let etudiant;
let compteDirection;

const reglerBibliotheque = async (actif) => {
    const [config] = await ConfigurationEtablissement.findOrCreate({ where: { id: 1 } });
    await config.update({ bibliotheque_active: actif });
    oublierIdentite();
};

const connecter = async (hote, compte) => {
    const agent = request.agent(serveur);
    const login = await agent.post("/api/auth/login").set("Host", hote).send({ email: compte.email, password: PASSWORD });
    expect(login.status).toBe(200);
    const cookie = login.headers["set-cookie"].find((valeur) => valeur.startsWith("csrf_token="));
    const csrf = decodeURIComponent(cookie.split(";")[0].slice("csrf_token=".length));
    return {
        get: (url) => agent.get(url).set("Host", hote),
        ecrire: (methode, url, contenu) => agent[methode](url).set("Host", hote).set("X-CSRF-Token", csrf).send(contenu),
        sansCsrf: (contenu) => agent.post(GESTION).set("Host", hote).send(contenu),
    };
};

beforeAll(async () => {
    serveur = app.listen(0);
    await resetDatabase({ reconstruire: true });
    await sequelize.query("CREATE DATABASE IF NOT EXISTS hestim_liens_s3_b_test");
    const { username, password } = sequelize.config;
    connexionB = new Sequelize(BASE_B, username, password, { ...sequelize.options, logging: false });
    await migrateurPour(connexionB).up();
    ecoleB = creerEtablissement("liens-b", connexionB);
    enregistrerEtablissement(HOTE_A, etablissementParDefaut());
    enregistrerEtablissement(HOTE_B, ecoleB);
    await dansA(() => reglerBibliotheque(true));
    await dansEtablissement(ecoleB, () => reglerBibliotheque(true));
    chef = await connecter(HOTE_A, await dansA(() => createUser("admin")));
    compteDirection = await dansA(() => createUser("admin"));
    await dansA(async () => {
        const roles = await RoleCompte.findAll({ where: { id_user: compteDirection.id_user } });
        for (const role of roles) if (role.role !== "direction") await role.destroy();
    });
    direction = await connecter(HOTE_A, compteDirection);
    enseignant = await connecter(HOTE_A, await dansA(() => createUser("enseignant")));
    etudiant = await connecter(HOTE_A, await dansA(() => createUser("etudiant")));
    autreChef = await connecter(HOTE_B, await dansEtablissement(ecoleB, () => createUser("admin")));
}, 300000);

afterAll(async () => {
    oublierEtablissements();
    oublierIdentite();
    if (serveur) await new Promise((resoudre) => serveur.close(resoudre));
    if (connexionB) {
        await connexionB.close();
        await sequelize.query("DROP DATABASE IF EXISTS hestim_liens_s3_b_test");
    }
    await closeDatabase();
});

test("exige une session, le droit nommé et la protection CSRF", async () => {
    expect((await request(serveur).get(LECTURE).set("Host", HOTE_A)).status).toBe(401);
    expect((await enseignant.get(GESTION)).status).toBe(403);
    expect((await etudiant.ecrire("post", GESTION, donnee("Refusé"))).status).toBe(403);
    expect((await chef.sansCsrf(donnee("Sans jeton"))).status).toBe(403);
    expect((await direction.ecrire("post", GESTION, donnee("Publié par la direction"))).status).toBe(201);
    await dansA(() => RoleCompte.destroy({ where: { id_user: compteDirection.id_user, role: "direction" } }));
    expect((await direction.get(GESTION)).status).toBe(403);
});

test("applique le public avant pagination, retire puis réactive un lien", async () => {
    const cible = await chef.ecrire("post", GESTION, donnee("A · Étudiants", "etudiants"));
    expect(cible.status).toBe(201);
    const uid = cible.body.uid;
    expect((await chef.ecrire("post", GESTION, donnee("B · Enseignants", "enseignants"))).status).toBe(201);
    const visibleEtudiant = await etudiant.get(LECTURE + "?page=1&limit=1");
    expect(visibleEtudiant.body.data).toEqual([expect.objectContaining({ uid, public_vise: "etudiants" })]);
    expect(visibleEtudiant.body.data[0]).not.toHaveProperty("actif");
    expect(visibleEtudiant.body.pagination.total).toBe(2);
    expect(visibleEtudiant.headers["cache-control"]).toBe("private, no-store");
    const visibleEnseignant = await enseignant.get(LECTURE + "?limit=1");
    expect(visibleEnseignant.body.data[0].public_vise).toBe("enseignants");
    expect((await chef.ecrire("patch", GESTION + "/" + uid, { actif: false })).body.actif).toBe(false);
    expect((await etudiant.get(LECTURE)).body.data.map((lien) => lien.uid)).not.toContain(uid);
    expect((await chef.get(GESTION)).body.data.find((lien) => lien.uid === uid).actif).toBe(false);
    expect((await chef.ecrire("patch", GESTION + "/" + uid, { actif: true, description: "<b>Témoin</b>" })).body.description).toBe("<b>Témoin</b>");
    expect((await etudiant.get(LECTURE)).body.data.map((lien) => lien.uid)).toContain(uid);
});

test("valide les champs, l'activation par école et les identifiants hors école", async () => {
    const cible = await chef.ecrire("post", GESTION, donnee("École A"));
    const autre = await autreChef.ecrire("post", GESTION, donnee("École B"));
    expect(cible.status).toBe(201);
    expect(autre.status).toBe(201);
    expect((await autreChef.get(GESTION)).body.data.map((lien) => lien.titre)).toEqual(["École B"]);
    expect((await autreChef.get(LECTURE)).body.data.map((lien) => lien.uid)).toEqual([autre.body.uid]);
    expect((await autreChef.ecrire("patch", GESTION + "/" + cible.body.uid, { titre: "Interdit" })).status).toBe(404);
    expect((await chef.ecrire("patch", GESTION + "/" + cible.body.uid, { id_ecole: 2 })).status).toBe(400);
    expect((await chef.ecrire("post", GESTION, { ...donnee("Invalide"), adresse: "http://ressources.example.test" })).status).toBe(400);
    expect((await chef.get(GESTION + "?limit=51")).status).toBe(400);
    await dansEtablissement(ecoleB, () => reglerBibliotheque(false));
    expect((await autreChef.get(LECTURE)).status).toBe(503);
    expect((await autreChef.get(GESTION)).status).toBe(503);
    expect((await chef.get(LECTURE)).status).toBe(200);
});

test("la migration se rejoue avec les données et refuse leur suppression", async () => {
    const queryInterface = sequelize.getQueryInterface();
    const avant = await dansA(() => LienBibliotheque.count());
    expect(avant).toBeGreaterThan(0);
    await up({ queryInterface });
    expect(await dansA(() => LienBibliotheque.count())).toBe(avant);
    await expect(down({ queryInterface })).rejects.toThrow(/contient des liens/);
    expect(await dansA(() => LienBibliotheque.count())).toBe(avant);
});

test("cumule les publics des rôles actifs et retire le public du rôle étudiant échu", async () => {
    await dansA(() => LienBibliotheque.destroy({ where: {} }));
    const compte = await dansA(() => createUser("enseignant"));
    // État de données fictif pour éprouver le filtrage, sans changer les règles d'attribution ADM-01.
    const id_user = compte.id_user;
    await dansA(() => RoleCompte.create({ id_user, role: "etudiant" }));
    const mixte = await connecter(HOTE_A, compte);
    for (const publicVise of ["tous", "etudiants", "enseignants"]) {
        expect((await chef.ecrire("post", GESTION, donnee(publicVise, publicVise))).status).toBe(201);
    }
    const liste = await mixte.get(LECTURE);
    expect(liste.status).toBe(200);
    expect(liste.body.data.map((lien) => lien.public_vise).sort()).toEqual(["enseignants", "etudiants", "tous"]);
    expect(liste.body.pagination.total).toBe(3);
    expect((await mixte.get(LECTURE + "?limit=1")).body.pagination).toMatchObject({ limit: 1, total: 3 });

    await dansA(() => RoleCompte.update({ fin_le: new Date(Date.now() - 60000) }, { where: { id_user, role: "etudiant" } }));
    const apres = await mixte.get(LECTURE);
    expect(apres.status).toBe(200);
    expect(apres.body.data.map((lien) => lien.public_vise).sort()).toEqual(["enseignants", "tous"]);
    expect(apres.body.pagination.total).toBe(2);
});

test("un intervenant voit le public enseignants et toute l'école", async () => {
    await dansA(() => LienBibliotheque.destroy({ where: {} }));
    const compte = await dansA(() => createUser("personnel"));
    await dansA(() => RoleCompte.create({ id_user: compte.id_user, role: "intervenant" }));
    const intervenant = await connecter(HOTE_A, compte);
    for (const publicVise of ["tous", "etudiants", "enseignants"]) {
        expect((await chef.ecrire("post", GESTION, donnee(publicVise, publicVise))).status).toBe(201);
    }
    const liste = await intervenant.get(LECTURE);
    expect(liste.status).toBe(200);
    expect(liste.body.data.map((lien) => lien.public_vise).sort()).toEqual(["enseignants", "tous"]);
    expect(liste.body.pagination.total).toBe(2);
    expect((await intervenant.get(GESTION)).status).toBe(403);
});
