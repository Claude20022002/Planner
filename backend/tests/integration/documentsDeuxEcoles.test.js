// Vérifie le registre DOC, la publication et le cloisonnement entre écoles.
import { randomUUID } from "node:crypto";
import { jest } from "@jest/globals";
import { Sequelize } from "sequelize";
import sequelize from "../../config/db.js";
import { anonymous, closeDatabase, createUser, loginAs, resetDatabase } from "./helpers/testApp.js";
import { creerEtablissement } from "./helpers/fabriqueEtablissement.js";
import { migrateurPour } from "../../migrations/migrator.js";
import { dansEtablissement, etablissementParDefaut } from "../../contexte/etablissement.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { DemandeDocument, DocumentDelivre, JournalSecurite, ModeleDocument, Users } from "../../models/index.js";
import { emettreDocument } from "../../services/documents/delivrance.js";
import { verifierParCode } from "../../services/documents/verification.js";
import { definirEnvoiArchiveS3 } from "../../services/documents/stockageArchive.js";
import { assurerModelesDeDepart } from "../../services/documents/modelesDeDepart.js";
import { detailDemande } from "../../services/documents/demandes.js";
import { avecRoles } from "../../services/habilitations/roles.js";

/**
 * Documents vérifiables (plan DOC-01 § 8 ; DOC-02 § 8) : délivrance par l'administration, droits,
 * vérification publique par le code (valide, invalide, altéré), anonymisation, diplôme et liste
 * blanche des champs, révocation et son journal, archive HTML, puis deux écoles dans deux bases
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

// Faux MinIO des archives (même esprit que tests/helpers/fauxS3.js, limité au domaine DOC) : il
// reçoit les commandes de stockageArchive.js et garde les objets par « seau/clé »
const fauxArchives = { objets: new Map(), appels: [], enPanne: false };
const CONFIGURATION_S3 = {
    S3_ENDPOINT: "http://minio.test:9000",
    S3_ADRESSE_PUBLIQUE: "https://fichiers.planner.test",
    S3_REGION: "us-east-1",
    S3_SEAU: "planner",
    S3_CLE_ACCES: "cle-de-test",
    S3_CLE_SECRETE: "secret-de-test-0123456789",
};

const installerFauxArchives = () => {
    Object.assign(process.env, CONFIGURATION_S3);
    definirEnvoiArchiveS3(async (commande) => {
        const { Bucket, Key } = commande.input;
        fauxArchives.appels.push({ type: commande.constructor.name, seau: Bucket, cle: Key });
        if (fauxArchives.enPanne) throw new Error("faux MinIO en panne");
        if (commande.constructor.name === "PutObjectCommand") {
            fauxArchives.objets.set(`${Bucket}/${Key}`, Buffer.from(commande.input.Body).toString("utf8"));
            return {};
        }
        if (commande.constructor.name === "GetObjectCommand") {
            const contenu = fauxArchives.objets.get(`${Bucket}/${Key}`);
            if (contenu === undefined) throw new Error("NoSuchKey");
            return { Body: { transformToByteArray: async () => new TextEncoder().encode(contenu) } };
        }
        throw new Error(`Commande inattendue : ${commande.constructor.name}`);
    });
};

const cleAttendue = (nomEcole, idDocument) => `ecoles/${nomEcole}/documents-delivres/${idDocument}/document.html`;

const statutDe = async (promesse) => {
    try {
        await promesse;
    } catch (e) {
        return e.status ?? e.name;
    }
    throw new Error("aucune erreur levée");
};

// Les modèles de départ ne sont pas semés par les migrations : ils s'installent à la première
// lecture de l'administration (services/documents/modelesDeDepart.js, plan DOC-01 § 6).
const modeleDe = (dans) =>
    dans(async () => {
        await assurerModelesDeDepart();
        return ModeleDocument.findOne({ where: { code_type: "certificat_scolarite" } });
    });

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
    // L'archive (DOC-02, Q8) : faux MinIO configuré dès le départ, la délivrance archive comme en
    // production ; le test de panne éteint le faux le temps d'une délivrance
    installerFauxArchives();
});

afterAll(async () => {
    definirEnvoiArchiveS3(null);
    await sequelize.query(`DROP DATABASE IF EXISTS \`${BASE_B}\``);
    await connexionB?.close();
    await closeDatabase();
});

beforeEach(async () => {
    for (const dans of [dansA, dansB]) await dans(() => DocumentDelivre.destroy({ where: {} }));
    fauxArchives.enPanne = false;
    fauxArchives.appels.length = 0;
    resetRateLimiters();
});

const delivrer = (client, corps) => client.send("post", "/api/documents", { id_modele: modeles.A.id_modele, ...corps });

test("7a : deux écoles avec la même demande numérique, code isolé et archive reprise après panne", async () => {
    const activation = jest.replaceProperty(process, "env", { ...process.env, DEMANDES_DOCUMENTS_ENSEIGNANTS_ACTIVES: "true" });
    let demandeB;
    try {
        const enseignant = await loginAs(comptes.A.enseignant);
        const direction = await loginAs(comptes.A.admin);
        const base = "/api/demandes-documents";
        const periode = { periode_debut: "2023-09-01", periode_fin: "2024-06-30" };
        const corps = { code_catalogue: "attestation_travail", ...periode, reference_creation: randomUUID() };
        const { body: { id } } = await enseignant.send("post", base, corps).expect(201);
        const autrePeriode = { periode_debut: "2022-09-01", periode_fin: "2023-06-30" };
        demandeB = await dansB(() => DemandeDocument.create({
            ...corps, ...autrePeriode, id_demande: id, id_user: comptes.B.enseignant.id_user,
            profil_demandeur: "enseignant", etat: "envoyee",
        }));
        expect((await enseignant.get(`${base}/${id}`).expect(200)).body).toMatchObject(periode);
        const detailB = await dansB(async () => detailDemande(await avecRoles(comptes.B.enseignant), id));
        expect(detailB).toMatchObject(autrePeriode);
        await direction.send("post", `${base}/${id}/prendre`).expect(200);
        fauxArchives.enPanne = true;
        const { body } = await direction.send("post", `${base}/${id}/delivrer`, {
            mode: "genere", langue: "fr", periode_confirmee: true,
        }).expect(200);
        const ligne = await dansA(() => DocumentDelivre.findByPk(body.id_document));
        expect(ligne.cle_archive).toBeNull();
        expect(await dansB(() => verifierParCode(ligne.code_verification))).toEqual({ statut: "invalide" });
        fauxArchives.enPanne = false;
        const route = `/api/documents/${ligne.id_document}/archive`;
        await direction.send("post", route).expect(200);
        await direction.get(route).expect(200).expect("Content-Disposition", /attachment/);
        expect(fauxArchives.appels.at(-1).cle).toBe(cleAttendue("defaut", ligne.id_document));
    } finally {
        activation.restore();
        // Les frises et les fichiers suivent la demande. DOC-02 fait ensuite descendre la base B.
        await dansB(() => demandeB?.destroy());
    }
});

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
        expect(modeles.body.data.map((modele) => modele.type).sort()).toEqual(["attestation", "certificat_scolarite", "diplome", "releve"]);
        // La liste blanche par défaut est ce que le papier imprime (DOC-02, Q6)
        expect(modeles.body.data.every((modele) => Array.isArray(modele.champs_publics))).toBe(true);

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

describe("migration 0094 puis 0096", () => {
    test("down puis up sur la base de B : les tables, les colonnes de DOC-02 et les quatre modèles reviennent", async () => {
        const tables = async () => (await connexionB.query("SELECT TABLE_NAME AS t FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME IN ('ModelesDocuments', 'DocumentsDelivres')"))[0].map((ligne) => ligne.t).sort();
        const colonnes = async () => (await connexionB.query("SELECT COLUMN_NAME AS c FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'DocumentsDelivres' AND COLUMN_NAME IN ('revoque_le', 'revoque_par', 'motif_revocation', 'cle_archive', 'empreinte_archive')"))[0].map((ligne) => ligne.c).sort();
        const listeBlanche = async () => (await connexionB.query("SELECT COLUMN_NAME AS c FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'ModelesDocuments' AND COLUMN_NAME = 'champs_publics'"))[0].length;

        expect(await tables()).toEqual(["DocumentsDelivres", "ModelesDocuments"]);
        expect(await colonnes()).toEqual(["cle_archive", "empreinte_archive", "motif_revocation", "revoque_le", "revoque_par"]);
        expect(await listeBlanche()).toBe(1);

        await migrateurPour(connexionB).down({ to: "0094-documents-delivres.js" });
        expect(await tables()).toEqual([]);

        await migrateurPour(connexionB).up();
        expect(await tables()).toEqual(["DocumentsDelivres", "ModelesDocuments"]);
        expect(await colonnes()).toHaveLength(5);
        // Une base neuve reste vide : la migration ne sème aucune ligne (invariant de baseNeuve)
        expect(await dansB(() => ModeleDocument.count())).toBe(0);

        // Le jeu de départ arrive à la première lecture de l'administration, et une seule fois
        await dansB(() => assurerModelesDeDepart());
        expect(await dansB(() => ModeleDocument.count())).toBe(4);
        expect(await dansB(() => ModeleDocument.count({ where: { code_type: "diplome" } }))).toBe(1);
        await dansB(() => assurerModelesDeDepart());
        expect(await dansB(() => ModeleDocument.count())).toBe(4);

        // La base de B a été recréée : ses modèles repartent du jeu de départ
        modeles.B = await modeleDe(dansB);
    });
});

describe("diplôme et liste blanche (DOC-02)", () => {
    const creerModele = (client, corps) => client.send("post", "/api/documents/modeles", { code_type: "diplome", validite_jours: null, ...corps });

    test("un diplôme se délivre et se vérifie comme un certificat", async () => {
        const admin = await loginAs(comptes.A.admin);
        const modele = await dansA(() => ModeleDocument.findOne({ where: { code_type: "diplome" } }));
        const reponse = await delivrer(admin, { id_modele: modele.id_modele, id_user: comptes.A.etudiant.id_user, filiere: "Gestion des organisations" });
        expect(reponse.status).toBe(201);
        expect(reponse.body).toMatchObject({ type: "diplome", statut: "delivre", titre: "Diplôme de fin de cycle" });
        expect(reponse.body.texte).toContain(comptes.A.etudiant.nom);
        expect(reponse.body.expire_le).toBeNull();

        const publique = await anonymous().get(`/api/documents/verification/${reponse.body.code}`);
        expect(publique.body.statut).toBe("valide");
        expect(publique.body.champs["personne.nom"]).toBe(comptes.A.etudiant.nom);
        expect(publique.body.champs.titre).toBe("Diplôme de fin de cycle");
    });

    test("une validité de modèle donne une date d'expiration au format du registre", async () => {
        const admin = await loginAs(comptes.A.admin);
        const modele = await creerModele(admin, { titre: "Diplôme valable un mois", corps_modele: "L'établissement {{ecole}} décerne ce diplôme à {{prenom}} {{nom}}.", validite_jours: 30 });
        const document = await delivrer(admin, { id_modele: modele.body.id, id_user: comptes.A.etudiant.id_user });
        const ligne = await dansA(() => DocumentDelivre.findByPk(document.body.id));
        expect(document.body.expire_le).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(String(ligne.expire_le)).toBe(document.body.expire_le);
    });

    test("un champ retiré de la liste blanche disparaît du public et reste en administration", async () => {
        const admin = await loginAs(comptes.A.admin);
        const modele = await creerModele(admin, {
            titre: "Diplôme avec mention",
            corps_modele: "L'établissement {{ecole}} décerne à {{prenom}} {{nom}} ce diplôme avec la mention {{mention}} au titre de {{annee}}.",
            champs_publics: ["titre", "personne.nom"],
        });
        expect(modele.status).toBe(201);
        expect(modele.body.champs_publics).toEqual(["titre", "personne.nom"]);

        const document = await delivrer(admin, { id_modele: modele.body.id, id_user: comptes.A.etudiant.id_user, mention: "Bien" });
        expect(document.status).toBe(201);
        const publique = await anonymous().get(`/api/documents/verification/${document.body.code}`);
        expect(publique.body.champs).toEqual({ titre: "Diplôme avec mention", "personne.nom": comptes.A.etudiant.nom });

        const administration = await admin.get(`/api/documents/${document.body.id}`);
        expect(administration.body.mention).toBe("Bien");
        expect(administration.body.champs).toContain("mention");
    });

    test("une clé autorisée mais absente du papier n'est jamais publiée", async () => {
        const admin = await loginAs(comptes.A.admin);
        const modele = await creerModele(admin, {
            titre: "Diplôme sans filière",
            corps_modele: "L'établissement {{ecole}} décerne ce diplôme à {{prenom}} {{nom}} au titre de {{annee}}.",
            champs_publics: ["personne.nom", "filiere", "mention"],
        });
        const document = await delivrer(admin, { id_modele: modele.body.id, id_user: comptes.A.etudiant.id_user, filiere: "Gestion des organisations", mention: "Bien" });
        const publique = await anonymous().get(`/api/documents/verification/${document.body.code}`);
        expect(publique.body.champs).toEqual({ "personne.nom": comptes.A.etudiant.nom });
    });

    test("une liste blanche de clés inconnues est refusée à l'écriture", async () => {
        const admin = await loginAs(comptes.A.admin);
        const reponse = await creerModele(admin, { titre: "Diplôme truqué", corps_modele: "L'établissement {{ecole}} décerne ce diplôme à {{prenom}} {{nom}}.", champs_publics: ["id_document"] });
        expect(reponse.status).toBe(400);
        expect(reponse.body.code).toBe("MODELE_INVALIDE");
    });
});

describe("révocation (DOC-02, Q4)", () => {
    test("révoquer : statut, date publique, motif interne, journal et sceau inchangé", async () => {
        const admin = await loginAs(comptes.A.admin);
        const document = await delivrer(admin, { id_user: comptes.A.etudiant.id_user });
        const avant = await dansA(() => DocumentDelivre.findByPk(document.body.id));

        const revoque = await admin.send("post", `/api/documents/${document.body.id}/revocation`, { motif: "Délivré au mauvais étudiant, à retirer" });
        expect(revoque.status).toBe(200);
        expect(revoque.body.statut).toBe("revoque");
        expect(revoque.body.revoque_le).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(revoque.body.motif_revocation).toBe("Délivré au mauvais étudiant, à retirer");

        const publique = await anonymous().get(`/api/documents/verification/${document.body.code}`);
        expect(publique.body.statut).toBe("revoque");
        expect(publique.body.revoque_le).toBe(revoque.body.revoque_le);
        expect(publique.body.motif_revocation).toBeUndefined();
        expect(JSON.stringify(publique.body)).not.toContain("mauvais étudiant");

        const apres = await dansA(() => DocumentDelivre.findByPk(document.body.id));
        expect(apres.empreinte).toBe(avant.empreinte);
        expect(apres.contenu_fige).toEqual(avant.contenu_fige);
        expect(apres.revoque_par).toBe(comptes.A.admin.id_user);

        const journaux = await dansA(() => JournalSecurite.findAll({ where: { evenement: "document_revoque" }, order: [["id_evenement", "DESC"]] }));
        expect(journaux).toHaveLength(1);
        expect(journaux[0].details).toMatchObject({ id_document: document.body.id, code: document.body.code });
        expect(journaux[0].id_acteur).toBe(comptes.A.admin.id_user);
        expect(journaux[0].id_user).toBe(comptes.A.etudiant.id_user);
    });

    test("un motif absent ou trop court est refusé ; la révocation ne se rejoue pas", async () => {
        const admin = await loginAs(comptes.A.admin);
        const document = await delivrer(admin, { id_user: comptes.A.etudiant.id_user });
        expect((await admin.send("post", `/api/documents/${document.body.id}/revocation`, {})).status).toBe(400);
        expect((await admin.send("post", `/api/documents/${document.body.id}/revocation`, { motif: "non" })).status).toBe(400);
        expect((await admin.send("post", `/api/documents/${document.body.id}/revocation`, { motif: "Retrait pour erreur de saisie" })).status).toBe(200);
        const encore = await admin.send("post", `/api/documents/${document.body.id}/revocation`, { motif: "Deuxième fois, refusée" });
        expect(encore.status).toBe(409);
        expect(encore.body.code).toBe("DOCUMENT_DEJA_REVOQUE");
    });

    test("un étudiant, un enseignant ou un anonyme ne révoquent pas", async () => {
        const admin = await loginAs(comptes.A.admin);
        const document = await delivrer(admin, { id_user: comptes.A.etudiant.id_user });
        const etudiant = await loginAs(comptes.A.etudiant);
        expect((await etudiant.send("post", `/api/documents/${document.body.id}/revocation`, { motif: "Je veux le retirer" })).status).toBe(403);
        const enseignant = await loginAs(comptes.A.enseignant);
        expect((await enseignant.send("post", `/api/documents/${document.body.id}/revocation`, { motif: "Je veux le retirer" })).status).toBe(403);
        expect([401, 403]).toContain((await anonymous().post(`/api/documents/${document.body.id}/revocation`).send({ motif: "Anonyme, refusé" })).status);
        expect((await dansA(() => DocumentDelivre.findByPk(document.body.id))).statut).toBe("delivre");
    });

    test("un certificat DOC-01 se révoque aussi (Q5)", async () => {
        const admin = await loginAs(comptes.A.admin);
        const document = await delivrer(admin, { id_user: comptes.A.etudiant.id_user });
        const revoque = await admin.send("post", `/api/documents/${document.body.id}/revocation`, { motif: "Certificat retiré après contrôle" });
        expect(revoque.body.statut).toBe("revoque");
        expect((await anonymous().get(`/api/documents/verification/${document.body.code}`)).body.statut).toBe("revoque");
    });
});

describe("archive HTML (DOC-02, Q8)", () => {
    test("la délivrance dépose l'archive sous le préfixe de l'école ; l'administration la relit", async () => {
        const admin = await loginAs(comptes.A.admin);
        const document = await delivrer(admin, { id_user: comptes.A.etudiant.id_user });
        const ligne = await dansA(() => DocumentDelivre.findByPk(document.body.id));
        expect(ligne.cle_archive).toBe(cleAttendue("defaut", ligne.id_document));
        expect(ligne.empreinte_archive).toMatch(/^[0-9a-f]{64}$/);
        expect(fauxArchives.objets.get(`planner/${ligne.cle_archive}`)).toContain(comptes.A.etudiant.nom);

        const archive = await admin.get(`/api/documents/${ligne.id_document}/archive`);
        expect(archive.status).toBe(200);
        expect(archive.headers["content-disposition"]).toContain("attachment");
        expect(archive.headers["x-content-type-options"]).toBe("nosniff");
        expect(archive.text).toContain(document.body.code);
        expect(archive.text).toContain("<!DOCTYPE html>");

        // Ni l'étudiant concerné, ni un anonyme ne lisent l'archive
        const etudiant = await loginAs(comptes.A.etudiant);
        expect((await etudiant.get(`/api/documents/${ligne.id_document}/archive`)).status).toBe(403);
        expect([401, 403]).toContain((await anonymous().get(`/api/documents/${ligne.id_document}/archive`)).status);
    });

    test("stockage muet : le document existe sans archive, puis « archiver à nouveau » le fait", async () => {
        const admin = await loginAs(comptes.A.admin);
        fauxArchives.enPanne = true;
        const document = await delivrer(admin, { id_user: comptes.A.etudiant.id_user });
        expect(document.status).toBe(201);
        expect(document.body.code).toMatch(/^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/);

        const sansArchive = await dansA(() => DocumentDelivre.findByPk(document.body.id));
        expect(sansArchive.cle_archive).toBeNull();
        expect((await admin.get(`/api/documents/${sansArchive.id_document}/archive`)).status).toBe(404);
        // La vérification publique ne dépend pas de l'archive
        expect((await anonymous().get(`/api/documents/verification/${document.body.code}`)).body.statut).toBe("valide");

        fauxArchives.enPanne = false;
        const reprise = await admin.send("post", `/api/documents/${sansArchive.id_document}/archive`);
        expect(reprise.status).toBe(200);
        expect(reprise.body.cle_archive).toBe(cleAttendue("defaut", sansArchive.id_document));
        const avecArchive = await dansA(() => DocumentDelivre.findByPk(document.body.id));
        expect(avecArchive.cle_archive).toBe(cleAttendue("defaut", sansArchive.id_document));
    });

    test("l'archive reste lisible après l'anonymisation du compte (nom figé)", async () => {
        const etudiant = await dansA(() => createUser("etudiant"));
        const admin = await loginAs(comptes.A.admin);
        const document = await delivrer(admin, { id_user: etudiant.id_user });
        await dansA(() => Users.update({ anonymise_le: new Date(), nom: "Anonyme", prenom: "Compte" }, { where: { id_user: etudiant.id_user } }));

        const archive = await admin.get(`/api/documents/${document.body.id}/archive`);
        expect(archive.status).toBe(200);
        expect(archive.text).toContain(etudiant.nom);
        expect(archive.text).not.toContain("Anonyme");
    });
});
