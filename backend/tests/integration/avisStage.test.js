import { verifierRefusDepot } from "../helpers/fichiers.js";
import { Sequelize } from "sequelize";
import sequelize from "../../config/db.js";
import { anonymous, closeDatabase, createUser, loginAs, resetDatabase } from "./helpers/testApp.js";
import { creerEtablissement } from "./helpers/fabriqueEtablissement.js";
import { migrateurPour } from "../../migrations/migrator.js";
import { dansEtablissement, etablissementParDefaut } from "../../contexte/etablissement.js";
import { AvisStage, Filiere } from "../../models/index.js";
import { avisPublies, deposerAvis } from "../../services/stages/avis.js";
import { lienPhoto } from "../../services/stages/photos.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { configurerS3DeTest, installerFauxS3 } from "../helpers/fauxS3.js";

/**
 * Avis de stage (STA-03, plan § 10) : consentement posé par le serveur, un avis par auteur, retrait,
 * photo sous `ecoles/<école>/stages/`, et isolation de deux écoles (PLA-04). Les tests d'API passent
 * par les routes réelles ; l'isolation, elle, se joue au service, dans deux bases (D-01).
 */

const ROUTE = "/api/avis-stage";
const BASES = "hestim_test_sta_b";

const AVIS = {
    company_name: "Société Exemple",
    company_city: "Casablanca",
    position: "Stagiaire data",
    description: "Une équipe accueillante et des projets concrets pendant deux mois.",
    rating: 4,
    is_paid: false,
    year_done: 2025,
    auteur_nomme: false,
    consent: true,
};

const JPEG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(64)]);
const PDF = Buffer.from("%PDF-1.7\ndeguisé en jpg\n");

const poserPhoto = (session, id, contenu, type = "image/jpeg") =>
    session.agent.put(`${ROUTE}/${id}/photo?nom=stage.jpg`).set("X-CSRF-Token", session.csrf).set("Content-Type", type).send(contenu);

const statutDe = async (promesse) => {
    try {
        await promesse;
    } catch (erreur) {
        return erreur.status;
    }
    throw new Error("aucune erreur levée");
};

let admin;
let retirerConfiguration;
let faux;

beforeAll(async () => {
    retirerConfiguration = configurerS3DeTest();
    await resetDatabase();
    admin = await createUser("admin");
});

afterAll(async () => {
    retirerConfiguration();
    await closeDatabase();
});

beforeEach(() => {
    faux = installerFauxS3();
    resetRateLimiters();
});

afterEach(() => faux.retirer());

describe("publication", () => {
    test("un avis avec consentement : 201, date posée par le serveur, visible de tous", async () => {
        const auteur = await createUser("etudiant");
        const lecteur = await createUser("etudiant");
        const res = await (await loginAs(auteur)).send("post", ROUTE, AVIS);
        expect(res.status).toBe(201);
        expect(res.body.modifie).toBe(false);
        expect(res.body.avis).toMatchObject({ company: "Société Exemple", rating: 4, has_photo: false, author: null, mine: true });

        const ligne = await AvisStage.findByPk(res.body.avis.id);
        expect(ligne.consentement_le).toBeInstanceOf(Date);
        expect(ligne.publie_le).toBeInstanceOf(Date);

        const liste = await (await loginAs(lecteur)).get(ROUTE);
        expect(liste.status).toBe(200);
        expect(liste.body.pagination).toMatchObject({ page: 1, limit: 12 });
        expect(liste.body.data.map((avis) => avis.id)).toContain(res.body.avis.id);
        expect(liste.body.data.find((avis) => avis.id === res.body.avis.id).mine).toBe(false);
    });

    test("l'auteur qui l'a demandé apparaît sous « prénom + initiale », jamais son nom complet", async () => {
        const auteur = await createUser("etudiant", { prenom: "Amina", nom: "Benali" });
        const res = await (await loginAs(auteur)).send("post", ROUTE, { ...AVIS, auteur_nomme: true });
        expect(res.body.avis.author).toBe("Amina B.");
    });

    test("sans consentement : 400 et aucune ligne écrite", async () => {
        const auteur = await createUser("etudiant");
        const avant = await AvisStage.count();
        const res = await (await loginAs(auteur)).send("post", ROUTE, { ...AVIS, consent: false });
        expect(res.status).toBe(400);
        expect(res.body.code).toBe("CONSENTEMENT_REQUIS");
        expect(await AvisStage.count()).toBe(avant);
    });

    test("un champ inconnu ou une note hors bornes : 400, aucune ligne", async () => {
        const auteur = await createUser("etudiant");
        const session = await loginAs(auteur);
        expect((await session.send("post", ROUTE, { ...AVIS, salary: 3000 })).body.code).toBe("AVIS_INVALIDE");
        expect((await session.send("post", ROUTE, { ...AVIS, rating: 6 })).status).toBe(400);
        expect(await AvisStage.count({ where: { id_user_auteur: auteur.id_user } })).toBe(0);
    });

    test("le second dépôt modifie l'avis, il n'en crée pas un second", async () => {
        const auteur = await createUser("etudiant");
        const session = await loginAs(auteur);
        const premier = await session.send("post", ROUTE, AVIS);
        const second = await session.send("post", ROUTE, { ...AVIS, rating: 5, description: "Une correction du texte d'origine, plus précise." });
        expect(second.status).toBe(201);
        expect(second.body.modifie).toBe(true);
        expect(second.body.avis).toMatchObject({ id: premier.body.avis.id, rating: 5 });
        expect(await AvisStage.count({ where: { id_user_auteur: auteur.id_user } })).toBe(1);
    });
});

describe("retrait", () => {
    test("l'auteur retire : absent de la liste, 404 par identifiant et pour la photo", async () => {
        const auteur = await createUser("etudiant");
        const session = await loginAs(auteur);
        const avis = (await session.send("post", ROUTE, AVIS)).body.avis;
        // La photo est posée avant le retrait : le 404 qui suit vient du retrait, pas de l'absence de photo
        expect((await poserPhoto(session, avis.id, JPEG)).status).toBe(200);
        expect((await session.get(`${ROUTE}/${avis.id}/photo`)).status).toBe(200);

        expect((await session.send("post", `${ROUTE}/${avis.id}/retrait`)).status).toBe(200);

        const liste = await session.get(ROUTE);
        expect(liste.body.data.map((a) => a.id)).not.toContain(avis.id);
        expect((await session.get(`${ROUTE}/${avis.id}`)).status).toBe(404);
        expect((await session.get(`${ROUTE}/${avis.id}/photo`)).status).toBe(404);
        // La clé demeure : le refus vient de `retire_le`, que `lienPhoto` filtre explicitement
        expect((await AvisStage.findByPk(avis.id)).cle_photo).toBeTruthy();
    });

    test("un autre étudiant ne retire pas (404) ; l'administration le peut", async () => {
        const auteur = await createUser("etudiant");
        const avis = (await (await loginAs(auteur)).send("post", ROUTE, AVIS)).body.avis;
        const autre = await createUser("etudiant");
        expect((await (await loginAs(autre)).send("post", `${ROUTE}/${avis.id}/retrait`)).status).toBe(404);
        expect((await (await loginAs(admin)).send("post", `${ROUTE}/${avis.id}/retrait`)).status).toBe(200);
        expect((await AvisStage.findByPk(avis.id)).retire_le).toBeInstanceOf(Date);
    });
});

describe("photo", () => {
    test("un JPEG est déposé sous ecoles/<école>/stages/, puis servi par un lien de 5 minutes", async () => {
        const auteur = await createUser("etudiant");
        const session = await loginAs(auteur);
        const avis = (await session.send("post", ROUTE, AVIS)).body.avis;

        const depot = await poserPhoto(session, avis.id, JPEG);
        expect(depot.status).toBe(200);
        expect(depot.body).toEqual({ has_photo: true });

        const ligne = await AvisStage.findByPk(avis.id);
        expect(ligne.cle_photo).toMatch(/^ecoles\/defaut\/stages\/[0-9a-f-]{36}$/);
        expect(ligne.photo_type_mime).toBe("image/jpeg");
        expect(faux.objets.has(`planner/${ligne.cle_photo}`)).toBe(true);

        const lien = await session.get(`${ROUTE}/${avis.id}/photo`);
        expect(lien.status).toBe(200);
        expect(lien.body.expire_secondes).toBe(300);
        expect(new URL(lien.body.url).pathname).toBe(`/planner/${ligne.cle_photo}`);
    });

    test("un PDF déguisé en JPEG et les autres dépôts invalides sont refusés sans objet", async () => {
        const auteur = await createUser("etudiant");
        const session = await loginAs(auteur);
        const avis = (await session.send("post", ROUTE, AVIS)).body.avis;

        expect((await poserPhoto(session, avis.id, PDF)).status).toBe(400);
        await verifierRefusDepot((contenu, type) => poserPhoto(session, avis.id, contenu, type), { typeAccepte: "image/jpeg", tailleMax: 2 * 1024 * 1024 });
        expect(faux.appels).toHaveLength(0);
        expect((await AvisStage.findByPk(avis.id)).cle_photo).toBeNull();
    });

    test("un avis d'un autre auteur : la photo répond 404, comme l'avis", async () => {
        const auteur = await createUser("etudiant");
        const avis = (await (await loginAs(auteur)).send("post", ROUTE, AVIS)).body.avis;
        const autre = await createUser("etudiant");
        expect((await poserPhoto(await loginAs(autre), avis.id, JPEG)).status).toBe(404);
    });
});

describe("session", () => {
    test("sans session : 401 en lecture, et 403 par la protection CSRF avant l'authentification en écriture", async () => {
        expect((await anonymous().get(ROUTE)).status).toBe(401);
        expect((await anonymous().get("/api/idees-projet")).status).toBe(401);
        // Même ordre que passerelle.test.js : CSRF s'exécute avant l'authentification sur /api
        const sansJeton = await anonymous().post(ROUTE).send(AVIS);
        expect(sansJeton.status).toBe(403);
        expect(sansJeton.body.code).toBe("CSRF_INVALID");
    });
});

describe("deux écoles (PLA-04)", () => {
    let ecoleA;
    let ecoleB;
    let connexionB;
    let avisA;

    beforeAll(async () => {
        await sequelize.query(`DROP DATABASE IF EXISTS \`${BASES}\``);
        await sequelize.query(`CREATE DATABASE \`${BASES}\``);
        const { username, password } = sequelize.config;
        connexionB = new Sequelize(BASES, username, password, { ...sequelize.options, logging: false });
        await migrateurPour(connexionB).up();
        ecoleA = etablissementParDefaut();
        ecoleB = creerEtablissement("b", connexionB);

        const etudiantA = await createUser("etudiant");
        avisA = await dansEtablissement(ecoleA, () => deposerAvis(etudiantA, AVIS));
    }, 90000);

    afterAll(async () => {
        await sequelize.query(`DROP DATABASE IF EXISTS \`${BASES}\``);
        await connexionB?.close();
    });

    test("l'avis de A n'apparaît pas dans la liste de B, et sa photo ne se signe pas depuis B", async () => {
        const etudiantB = await dansEtablissement(ecoleB, () => createUser("etudiant"));
        const filiereB = await dansEtablissement(ecoleB, () => Filiere.create({ code_filiere: "STA-B", nom_filiere: "Filière B" }));
        expect(filiereB.id_filiere).toBeGreaterThan(0);
        await dansEtablissement(ecoleB, () => deposerAvis(etudiantB, { ...AVIS, company_name: "Atelier Démo", position: "Stagiaire réseau" }));

        const listeB = await dansEtablissement(ecoleB, () => avisPublies(etudiantB, {}));
        expect(listeB.data.map((avis) => avis.company)).toEqual(["Atelier Démo"]);

        const listeA = await dansEtablissement(ecoleA, () => avisPublies(etudiantB, {}));
        expect(listeA.data.map((avis) => avis.company)).toContain("Société Exemple");

        expect(await statutDe(dansEtablissement(ecoleB, () => lienPhoto(avisA.avis.id)))).toBe(404);
    });
});
