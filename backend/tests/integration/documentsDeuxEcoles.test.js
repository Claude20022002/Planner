import { jest } from "@jest/globals";
import { Sequelize } from "sequelize";
import sequelize from "../../config/db.js";
import { anonymous, closeDatabase, createUser, loginAs, resetDatabase } from "./helpers/testApp.js";
import { creerEtablissement } from "./helpers/fabriqueEtablissement.js";
import { migrateurPour } from "../../migrations/migrator.js";
import { dansEtablissement, etablissementParDefaut } from "../../contexte/etablissement.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { DocumentDelivre, ModeleDocument, Users } from "../../models/index.js";
import { emettreDocument } from "../../services/documents/delivrance.js";
import { verifierParCode } from "../../services/documents/verification.js";

/**
 * Documents vérifiables, DOC-01 (plan § 8) : délivrance par l'administration, droits, vérification
 * publique par le code (valide, invalide, altéré), anonymisation, puis deux écoles dans deux bases
 * (D-01) : un code de l'une ne vaut rien dans l'autre.
 */

const BASE_B = "planner_test_documents_b";
jest.setTimeout(180000);

let ecoleA;
let ecoleB;
let connexionB;
const comptes = { A: {}, B: {} };
const modeles = { A: null, B: null };

const dansA = (fn) => dansEtablissement(ecoleA, fn);
const dansB = (fn) => dansEtablissement(ecoleB, fn);

const statutDe = async (promesse) => {
    try {
        await promesse;
    } catch (e) {
        return e.status ?? e.name;
    }
    throw new Error("aucune erreur levée");
};

const modeleDe = (dans) => dans(() => ModeleDocument.findOne({ where: { code_type: "certificat_scolarite" } }));

beforeAll(async () => {
    await resetDatabase();
    await sequelize.query(`DROP DATABASE IF EXISTS \`${BASE_B}\``);
    await sequelize.query(`CREATE DATABASE \`${BASE_B}\``);
    const { username, password } = sequelize.config;
    connexionB = new Sequelize(BASE_B, username, password, { ...sequelize.options, logging: false });
    await migrateurPour(connexionB).up();
    ecoleA = etablissementParDefaut();
    ecoleB = creerEtablissement("b", connexionB);

    for (const [nom, dans] of [["A", dansA], ["B", dansB]]) {
        comptes[nom] = {
            admin: await dans(() => createUser("admin")),
            etudiant: await dans(() => createUser("etudiant")),
            autre: await dans(() => createUser("etudiant")),
            enseignant: await dans(() => createUser("enseignant")),
        };
        modeles[nom] = await modeleDe(dans);
    }
});

afterAll(async () => {
    await sequelize.query(`DROP DATABASE IF EXISTS \`${BASE_B}\``);
    await connexionB?.close();
    await closeDatabase();
});

beforeEach(async () => {
    for (const dans of [dansA, dansB]) await dans(() => DocumentDelivre.destroy({ where: {} }));
    resetRateLimiters();
});

const delivrer = (client, corps) => client.send("post", "/api/documents", { id_modele: modeles.A.id_modele, ...corps });

describe("délivrance", () => {
    test("l'administration délivre un certificat : code, contenu figé, sceau et champs imprimés", async () => {
        const admin = await loginAs(comptes.A.admin);
        const reponse = await delivrer(admin, { id_user: comptes.A.etudiant.id_user, filiere: "Gestion des organisations" });
        expect(reponse.status).toBe(201);
        const document = reponse.body;
        expect(document.code).toMatch(/^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/);
        expect(document).toMatchObject({
            type: "certificat_scolarite",
            statut: "delivre",
            titre: "Certificat de scolarité",
            filiere: "Gestion des organisations",
        });
        expect(document.personne).toMatchObject({ nom: comptes.A.etudiant.nom, prenom: comptes.A.etudiant.prenom });
        expect(document.texte).toContain(comptes.A.etudiant.nom);
        expect(document.texte).not.toContain("{{");
        // Le corps du modèle de départ ne porte ni mention ni filière : le papier ne les montre pas
        expect(document.champs).toContain("personne.nom");
        expect(document.champs).not.toContain("mention");
        const ligne = await dansA(() => DocumentDelivre.findByPk(document.id));
        expect(ligne.empreinte).toMatch(/^[\w-]{1,24}:[0-9a-f]{64}$/);
        expect(ligne.contenu_fige.code).toBe(document.code);
    });

    test("un étudiant, un enseignant ou un anonyme ne délivrent pas", async () => {
        const etudiant = await loginAs(comptes.A.etudiant);
        expect((await delivrer(etudiant, { id_user: comptes.A.etudiant.id_user })).status).toBe(403);
        const enseignant = await loginAs(comptes.A.enseignant);
        expect((await delivrer(enseignant, { id_user: comptes.A.etudiant.id_user })).status).toBe(403);
        // Sans jeton CSRF, la requête est refusée avant même l'authentification (403, app.js)
        expect([401, 403]).toContain((await anonymous().post("/api/documents").send({ id_modele: modeles.A.id_modele, id_user: comptes.A.etudiant.id_user })).status);
        expect(await dansA(() => DocumentDelivre.count())).toBe(0);
    });

    test("deux délivrances ne partagent pas le même code", async () => {
        const admin = await loginAs(comptes.A.admin);
        const un = await delivrer(admin, { id_user: comptes.A.etudiant.id_user });
        const deux = await delivrer(admin, { id_user: comptes.A.autre.id_user });
        expect(un.body.code).not.toBe(deux.body.code);
        expect(await dansA(() => DocumentDelivre.count())).toBe(2);
    });

    test("un compte anonymisé ne reçoit plus de document", async () => {
        const anonyme = await dansA(() => createUser("etudiant"));
        await dansA(() => Users.update({ anonymise_le: new Date() }, { where: { id_user: anonyme.id_user } }));
        const admin = await loginAs(comptes.A.admin);
        expect((await delivrer(admin, { id_user: anonyme.id_user })).status).toBe(409);
        expect(await dansA(() => DocumentDelivre.count())).toBe(0);
    });

    test("un modèle inconnu ou une personne qui n'est pas étudiante : refus", async () => {
        const admin = await loginAs(comptes.A.admin);
        expect((await admin.send("post", "/api/documents", { id_modele: 999999, id_user: comptes.A.etudiant.id_user })).status).toBe(404);
        expect((await delivrer(admin, { id_user: comptes.A.admin.id_user })).status).toBe(400);
    });
});

describe("registre et droits", () => {
    test("l'étudiant ne voit que ses documents ; l'administration voit tout", async () => {
        const admin = await loginAs(comptes.A.admin);
        const sien = await delivrer(admin, { id_user: comptes.A.etudiant.id_user });
        await delivrer(admin, { id_user: comptes.A.autre.id_user });

        const etudiant = await loginAs(comptes.A.etudiant);
        const liste = await etudiant.get("/api/documents");
        expect(liste.status).toBe(200);
        expect(liste.body.data).toHaveLength(1);
        expect(liste.body.data[0].id).toBe(sien.body.id);

        const tout = await admin.get("/api/documents");
        expect(tout.body.data).toHaveLength(2);
        const filtres = await admin.get(`/api/documents?id_user=${comptes.A.autre.id_user}`);
        expect(filtres.body.data).toHaveLength(1);
    });

    test("le document d'un autre étudiant répond 404, jamais 403", async () => {
        const admin = await loginAs(comptes.A.admin);
        const document = await delivrer(admin, { id_user: comptes.A.etudiant.id_user });
        const autre = await loginAs(comptes.A.autre);
        expect((await autre.get(`/api/documents/${document.body.id}`)).status).toBe(404);
        const sien = await loginAs(comptes.A.etudiant);
        expect((await sien.get(`/api/documents/${document.body.id}`)).status).toBe(200);
    });

    test("les modèles de départ sont là ; l'étudiant ne les lit pas, l'administration les modifie", async () => {
        const admin = await loginAs(comptes.A.admin);
        const modeles = await admin.get("/api/documents/modeles");
        expect(modeles.status).toBe(200);
        expect(modeles.body.data.map((modele) => modele.type).sort()).toEqual(["attestation", "certificat_scolarite", "releve"]);

        const modele = modeles.body.data.find((m) => m.type === "attestation");
        const modifie = await admin.send("put", `/api/documents/modeles/${modele.id}`, { validite_jours: 90 });
        expect(modifie.status).toBe(200);
        expect(modifie.body.validite_jours).toBe(90);

        const etudiant = await loginAs(comptes.A.etudiant);
        expect((await etudiant.get("/api/documents/modeles")).status).toBe(403);
    });
});

describe("vérification publique", () => {
    test("un code connu rend « valide » et les champs du papier, sans compte", async () => {
        const admin = await loginAs(comptes.A.admin);
        const document = await delivrer(admin, { id_user: comptes.A.etudiant.id_user });
        const reponse = await anonymous().get(`/api/documents/verification/${document.body.code}`);
        expect(reponse.status).toBe(200);
        expect(reponse.headers["cache-control"]).toBe("no-store");
        expect(reponse.headers["x-robots-tag"]).toBe("noindex");
        expect(reponse.body.statut).toBe("valide");
        expect(reponse.body.champs["personne.nom"]).toBe(comptes.A.etudiant.nom);
        expect(reponse.body.champs.statut).toBeUndefined();
        expect(reponse.body.champs.empreinte).toBeUndefined();
    });

    test("le code se saisit en minuscules, avec ou sans tirets", async () => {
        const admin = await loginAs(comptes.A.admin);
        const document = await delivrer(admin, { id_user: comptes.A.etudiant.id_user });
        const nu = document.body.code.replace(/-/g, "").toLowerCase();
        expect((await anonymous().get(`/api/documents/verification/${nu}`)).body.statut).toBe("valide");
    });

    test("un code inconnu ou illisible rend « invalide »", async () => {
        expect((await anonymous().get("/api/documents/verification/AB12-CD34-EF56")).body).toEqual({ statut: "invalide" });
        expect((await anonymous().get("/api/documents/verification/trop-court")).body).toEqual({ statut: "invalide" });
    });

    test("un contenu retouché en base rend « altéré », sans aucun champ", async () => {
        const admin = await loginAs(comptes.A.admin);
        const document = await delivrer(admin, { id_user: comptes.A.etudiant.id_user });
        const ligne = await dansA(() => DocumentDelivre.findByPk(document.body.id));
        await dansA(() => DocumentDelivre.update({ contenu_fige: { ...ligne.contenu_fige, texte: "Texte retouché après délivrance" } }, { where: { id_document: ligne.id_document } }));
        const reponse = await anonymous().get(`/api/documents/verification/${document.body.code}`);
        expect(reponse.body).toEqual({ statut: "altéré" });
    });

    test("après une anonymisation, le document reste valide sous le nom figé", async () => {
        const etudiant = await dansA(() => createUser("etudiant"));
        const admin = await loginAs(comptes.A.admin);
        const document = await delivrer(admin, { id_user: etudiant.id_user });
        await dansA(() => Users.update({ anonymise_le: new Date(), nom: "Anonyme", prenom: "Compte" }, { where: { id_user: etudiant.id_user } }));
        const reponse = await anonymous().get(`/api/documents/verification/${document.body.code}`);
        expect(reponse.body.statut).toBe("valide");
        expect(reponse.body.champs["personne.nom"]).toBe(etudiant.nom);
    });

    test("le balayage de codes est limité", async () => {
        for (let essai = 0; essai < 60; essai += 1) {
            expect((await anonymous().get("/api/documents/verification/AB12-CD34-EF56")).status).toBe(200);
        }
        expect((await anonymous().get("/api/documents/verification/AB12-CD34-EF56")).status).toBe(429);
    });
});

describe("deux écoles (D-01)", () => {
    test("un code de l'école B ne vaut rien dans l'école A, et le registre reste chez elle", async () => {
        const documentB = await dansB(() => emettreDocument(comptes.B.admin, { id_modele: modeles.B.id_modele, id_user: comptes.B.etudiant.id_user }));
        expect(await dansB(() => verifierParCode(documentB.code))).toMatchObject({ statut: "valide" });
        expect(await dansA(() => verifierParCode(documentB.code))).toEqual({ statut: "invalide" });
        expect(await dansA(() => DocumentDelivre.count())).toBe(0);
        expect(await dansB(() => DocumentDelivre.count())).toBe(1);
    });

    test("les droits de l'école B ne valent que dans B", async () => {
        await dansA(() => emettreDocument(comptes.A.admin, { id_modele: modeles.A.id_modele, id_user: comptes.A.etudiant.id_user }));
        const documentA = await dansA(() => DocumentDelivre.findOne());
        expect(await statutDe(dansB(() => emettreDocument(comptes.B.etudiant, { id_modele: modeles.B.id_modele, id_user: comptes.B.etudiant.id_user })))).toBe(403);
        expect(await dansB(() => DocumentDelivre.findOne({ where: { id_document: documentA.id_document } }))).toBeNull();
    });
});

describe("migration 0094", () => {
    test("down puis up sur la base de B : les deux tables partent et reviennent avec leurs modèles", async () => {
        const tables = async () => (await connexionB.query("SELECT TABLE_NAME AS t FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME IN ('ModelesDocuments', 'DocumentsDelivres')"))[0].map((ligne) => ligne.t).sort();
        expect(await tables()).toEqual(["DocumentsDelivres", "ModelesDocuments"]);
        await migrateurPour(connexionB).down({ to: "0094-documents-delivres.js" });
        expect(await tables()).toEqual([]);
        await migrateurPour(connexionB).up();
        expect(await tables()).toEqual(["DocumentsDelivres", "ModelesDocuments"]);
        expect(await dansB(() => ModeleDocument.count())).toBe(3);
    });
});
