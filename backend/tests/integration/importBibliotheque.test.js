import { jest } from "@jest/globals";
import { Sequelize } from "sequelize";
import JSZip from "jszip";
import sequelize from "../../config/db.js";
import { resetDatabase, closeDatabase, createUser, loginAs, anonymous } from "./helpers/testApp.js";
import { creerEtablissement } from "./helpers/fabriqueEtablissement.js";
import { migrateurPour } from "../../migrations/migrator.js";
import { dansEtablissement, etablissementParDefaut } from "../../contexte/etablissement.js";
import { Cours, DocumentBibliotheque, Filiere } from "../../models/index.js";
import { configurerS3DeTest, installerFauxS3 } from "../helpers/fauxS3.js";
import { importerArchive } from "../../services/bibliotheque/import/importer.js";
import { archiveMenteuse } from "../helpers/zipMenteur.js";

/**
 * BIB-11 (plan § 6 et § 10) : l'import d'une archive dans la Bibliothèque, par la route et par le
 * service. Deux écoles, deux bases (D-01), un seul seau ; l'archive est construite avec JSZip comme
 * `tests/helpers/supports.js` le fait déjà. Les tests d'écriture passent par le faux S3 : aucun réseau.
 */

jest.setTimeout(240000);

const BASE_B = "hestim_test_bib_import_b";
const MO = 1024 * 1024;
const PDF = (texte = "support de test") => Buffer.from(`%PDF-1.7\n${texte}\n`);
const CLE_A = "planner/ecoles/defaut/bibliotheque/";
const ROUTE = "/api/bibliotheque/import";

let ecoleA;
let ecoleB;
let connexionB;
let faux;
let retirerConfiguration;
let admin;
let enseignant;
let etudiant;
let coursA;
let filiereB;

const dansA = (fn) => dansEtablissement(ecoleA, fn);
const dansB = (fn) => dansEtablissement(ecoleB, fn);

/** Archive ZIP à partir d'une liste [chemin, contenu]. */
const archive = async (fichiers) => {
    const zip = new JSZip();
    for (const [chemin, contenu] of fichiers) zip.file(chemin, contenu);
    return zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" });
};

/** Envoi de l'archive par la route, avec le cookie de session et le jeton CSRF du client. */
const envoyer = (client, corps, requete = "?type=cours") =>
    client.agent.post(`${ROUTE}${requete}`).set("X-CSRF-Token", client.csrf).set("Content-Type", "application/zip").send(corps);

const creerFiliereEtCours = (code, codeFiliere) =>
    dansA(async () => {
        const filiere = await Filiere.create({ code_filiere: codeFiliere, nom_filiere: `Filière ${codeFiliere}` });
        return Cours.create({ code_cours: code, nom_cours: `Cours ${code}`, niveau: "3A", volume_horaire: 20, type_cours: "CM", semestre: "S1", id_filiere: filiere.id_filiere });
    });

const documentsA = () => dansA(() => DocumentBibliotheque.findAll({ raw: true }));

beforeAll(async () => {
    retirerConfiguration = configurerS3DeTest();
    await resetDatabase();
    await sequelize.query(`DROP DATABASE IF EXISTS \`${BASE_B}\``);
    await sequelize.query(`CREATE DATABASE \`${BASE_B}\``);
    const { username, password } = sequelize.config;
    connexionB = new Sequelize(BASE_B, username, password, { ...sequelize.options, logging: false });
    await migrateurPour(connexionB).up();
    ecoleA = etablissementParDefaut();
    ecoleB = creerEtablissement("b", connexionB);

    admin = await loginAs(await createUser("admin"));
    enseignant = await loginAs(await createUser("enseignant"));
    etudiant = await loginAs(await createUser("etudiant"));

    coursA = await creerFiliereEtCours("INF101", "IIA");
    filiereB = await dansA(() => Filiere.create({ code_filiere: "GEA", nom_filiere: "Génie des eaux" }));
    // Un module d'une autre filière de la même école : « iia/GES101/… » doit être refusé
    await dansA(() =>
        Cours.create({ code_cours: "GES101", nom_cours: "Hydraulique", niveau: "1A", volume_horaire: 20, type_cours: "CM", semestre: "S1", id_filiere: filiereB.id_filiere })
    );
});

afterAll(async () => {
    retirerConfiguration();
    await sequelize.query(`DROP DATABASE IF EXISTS \`${BASE_B}\``);
    await connexionB?.close();
    await closeDatabase();
});

beforeEach(async () => {
    faux = installerFauxS3();
    await dansA(() => DocumentBibliotheque.destroy({ where: {} }));
});

afterEach(() => faux?.retirer());

describe("import nominal", () => {
    test("trois documents écrits, trois objets déposés, auteur nul et publication directe", async () => {
        const corps = await archive([
            ["iia/INF101/cours/chapitre-1.pdf", PDF("chapitre 1")],
            ["iia/INF101/td/serie-1.pdf", PDF("série 1")],
            ["iia/INF101/sujet-2025.pdf", PDF("sujet 2025")],
        ]);

        const reponse = await envoyer(admin, corps, "?type=cours&annee=2025");

        expect(reponse.status).toBe(200);
        expect(reponse.body).toMatchObject({ crees: 3, deja_presents: 0, refus: [] });
        expect(reponse.body.message).toBe("Import terminé : 3 documents ajoutés, 0 déjà présent, 0 refusé");

        const documents = await documentsA();
        expect(documents).toHaveLength(3);
        for (const document of documents) {
            expect(document.id_user_auteur).toBeNull();
            expect(document.statut).toBe("publie");
            expect(document.annee_concernee).toBe(2025);
            expect(document.origine).toMatch(/^import:[0-9a-f]{64}$/);
            expect(document.titre).not.toMatch(/\.pdf$/);
            expect(document.cle_fichier.startsWith("ecoles/defaut/bibliotheque/")).toBe(true);
        }
        // « sujet-2025.pdf » sans dossier de type : le type vient du paramètre ; les deux autres du dossier
        expect(documents.map((d) => d.type).sort()).toEqual(["cours", "cours", "td"]);
        expect(faux.appels.filter((a) => a.type === "PutObjectCommand")).toHaveLength(3);
        expect([...faux.objets.keys()].every((cle) => cle.startsWith(CLE_A))).toBe(true);
    });

    test("le rejeu de la même archive ne crée rien et ne dépose aucun objet de plus", async () => {
        const corps = await archive([
            ["iia/INF101/cours/chapitre-1.pdf", PDF("chapitre 1")],
            ["iia/INF101/td/serie-1.pdf", PDF("série 1")],
            ["iia/INF101/sujet-2025.pdf", PDF("sujet 2025")],
        ]);
        await envoyer(admin, corps);
        const appels = faux.appels.length;

        const rejeu = await envoyer(admin, corps);

        expect(rejeu.body).toMatchObject({ crees: 0, deja_presents: 3, refus: [] });
        expect(faux.appels.length).toBe(appels);
        expect(await documentsA()).toHaveLength(3);
    });
});

describe("erreurs volontaires", () => {
    test("deux valides, les autres refusées avec leur motif, rien d'autre écrit", async () => {
        const corps = await archive([
            ["iia/INF101/td/serie-1.pdf", PDF("série 1")],
            ["iia/INF101/sujet-2025.pdf", PDF("sujet 2025")],
            ["iia/INF101/notes.txt", "du texte"],
            ["iia/INF101/faux.pdf", "pas un PDF"],
            ["iia/INCONNU/sujet.pdf", PDF("module inconnu")],
            ["inconnue/INF101/sujet.pdf", PDF("filière inconnue")],
            ["iia/GES101/sujet.pdf", PDF("module d'une autre filière")],
            ["iia/INF101/enorme.pdf", Buffer.alloc(21 * MO)],
        ]);

        const reponse = await envoyer(admin, corps, "?type=cours");

        expect(reponse.status).toBe(200);
        expect(reponse.body.crees).toBe(2);
        const motifs = Object.fromEntries(reponse.body.refus.map((r) => [r.chemin, r.motif]));
        expect(Object.keys(motifs).sort()).toEqual([
            "iia/GES101/sujet.pdf",
            "iia/INCONNU/sujet.pdf",
            "iia/INF101/enorme.pdf",
            "iia/INF101/faux.pdf",
            "iia/INF101/notes.txt",
            "inconnue/INF101/sujet.pdf",
        ]);
        expect(motifs["iia/INF101/notes.txt"]).toBe("Type de fichier non accepté : .txt");
        expect(motifs["iia/INF101/faux.pdf"]).toBe("Le contenu du fichier ne correspond pas à son type");
        expect(motifs["iia/INCONNU/sujet.pdf"]).toBe("Module inconnu dans cette filière : INCONNU");
        expect(motifs["inconnue/INF101/sujet.pdf"]).toBe("Filière inconnue : inconnue");
        expect(motifs["iia/GES101/sujet.pdf"]).toBe("Module inconnu dans cette filière : GES101");
        expect(motifs["iia/INF101/enorme.pdf"]).toBe("Fichier trop volumineux : 20 Mo au plus");

        expect(await documentsA()).toHaveLength(2);
        expect(faux.appels.filter((a) => a.type === "PutObjectCommand")).toHaveLength(2);
    });

    test("un document déposé à la main puis importé donne deux lignes : le cas est connu", async () => {
        const contenu = PDF("même contenu");
        await dansA(async () => {
            const { enregistrerDocument } = await import("../../services/bibliotheque/documents.js");
            await enregistrerDocument({ id_user: admin.user.id_user, role: "admin" }, { contenu, type: "application/pdf", nom: "manuel.pdf" }, { id_cours: coursA.id_cours, type: "cours", titre: "Manuel" });
        });

        const reponse = await envoyer(admin, await archive([["iia/INF101/cours/manuel.pdf", contenu]]));

        expect(reponse.body.crees).toBe(1);
        expect(await documentsA()).toHaveLength(2);
    });
});

describe("bornes", () => {
    test("une archive de plus de 20 Mo est refusée avant toute lecture", async () => {
        const reponse = await envoyer(admin, Buffer.alloc(21 * MO, 0x50));

        expect(reponse.status).toBe(413);
        expect(reponse.body.message).toBe("Archive trop volumineuse : 20 Mo au plus");
        expect(await documentsA()).toHaveLength(0);
    });

    test("301 fichiers sont refusés en bloc avec le motif", async () => {
        const fichiers = Array.from({ length: 301 }, (_, i) => [`iia/INF101/td/f${i}.pdf`, PDF(`f${i}`)]);
        const reponse = await envoyer(admin, await archive(fichiers), "?type=td");

        expect(reponse.status).toBe(400);
        expect(reponse.body.message).toBe("Import limité à 300 fichiers par archive : 301 trouvés");
        expect(await documentsA()).toHaveLength(0);
    });

    test("une archive sans fichier utile est refusée", async () => {
        const reponse = await envoyer(admin, await archive([["iia/INF101/.DS_Store", "x"]]));

        expect(reponse.status).toBe(400);
        expect(reponse.body.message).toBe("L'archive ne contient aucun fichier utile");
    });

    test("une bombe ZIP est arrêtée en cours de lecture, sans croire l'en-tête", async () => {
        // L'entrée annonce 1 Ko : 25 Mo sont réellement dedans. L'archive elle-même reste petite
        // (le contenu est compressible), donc seule la lecture en flux peut la démasquer.
        const falsifiee = await archiveMenteuse({ chemin: "iia/INF101/mensonge.pdf", annonce: 1024, taille: 25 * MO });

        const reponse = await envoyer(admin, falsifiee, "?type=cours");
        expect(reponse.status).toBe(200);
        expect(reponse.body.crees).toBe(0);
        expect(reponse.body.refus).toEqual([{ chemin: "iia/INF101/mensonge.pdf", motif: "Fichier trop volumineux : 20 Mo au plus" }]);
    });
});

describe("droits", () => {
    test("sans session la route est fermée, et un compte non administrateur n'entre pas", async () => {
        const corps = await archive([["iia/INF101/cours/chapitre-1.pdf", PDF()]]);

        // Sans jeton CSRF, la requête est arrêtée avant l'authentification (même ordre que passerelle.test.js)
        const sansJeton = await anonymous().post(ROUTE).set("Content-Type", "application/zip").send(corps);
        expect(sansJeton.status).toBe(403);
        expect(sansJeton.body.code).toBe("CSRF_INVALID");
        expect((await envoyer(etudiant, corps)).status).toBe(403);
        expect((await envoyer(enseignant, corps)).status).toBe(403);
        expect(await documentsA()).toHaveLength(0);
    });

    test("un stockage non configuré répond 503 sans écrire de ligne", async () => {
        const avant = { endpoint: process.env.S3_ENDPOINT, cle: process.env.S3_CLE_ACCES, secret: process.env.S3_CLE_SECRETE };
        delete process.env.S3_ENDPOINT;
        delete process.env.S3_CLE_ACCES;
        delete process.env.S3_CLE_SECRETE;
        try {
            const reponse = await envoyer(admin, await archive([["iia/INF101/cours/chapitre-1.pdf", PDF()]]));
            expect(reponse.status).toBe(503);
            expect(await documentsA()).toHaveLength(0);
        } finally {
            process.env.S3_ENDPOINT = avant.endpoint;
            process.env.S3_CLE_ACCES = avant.cle;
            process.env.S3_CLE_SECRETE = avant.secret;
        }
    });
});

describe("deux écoles", () => {
    test("importé dans A, le même contenu reste introuvable dans B ; dans B il devient un document de B", async () => {
        const corps = await archive([["iia/INF101/cours/chapitre-1.pdf", PDF("chapitre 1")]]);
        const compteB = await dansB(() => createUser("admin"));

        const dansBResultat = await dansB(async () => {
            const filiere = await Filiere.create({ code_filiere: "IIA", nom_filiere: "Filière IIA de B" });
            await Cours.create({ code_cours: "INF101", nom_cours: "Cours de B", niveau: "3A", volume_horaire: 20, type_cours: "CM", semestre: "S1", id_filiere: filiere.id_filiere });
            return importerArchive(corps, { type: "cours" }, { id_user: compteB.id_user, role: "admin" });
        });
        const dansAResultat = await dansA(() => importerArchive(corps, { type: "cours" }, { id_user: admin.user.id_user, role: "admin" }));

        expect(dansAResultat.crees).toBe(1);
        expect(dansBResultat.crees).toBe(1);
        const documentA = (await documentsA())[0];
        const documentB = (await dansB(() => DocumentBibliotheque.findAll({ raw: true })))[0];
        expect(documentA.cle_fichier.startsWith("ecoles/defaut/")).toBe(true);
        expect(documentB.cle_fichier.startsWith("ecoles/b/")).toBe(true);
    });
});

describe("durée", () => {
    test("300 petits fichiers, mesurés : la valeur est reportée dans la PR", async () => {
        const fichiers = Array.from({ length: 300 }, (_, i) => [`iia/INF101/td/f${i}.pdf`, PDF(`fiche ${i}`)]);
        const corps = await archive(fichiers);

        const debut = Date.now();
        const reponse = await envoyer(admin, corps, "?type=td");
        const duree = Date.now() - debut;

        expect(reponse.status).toBe(200);
        expect(reponse.body.crees).toBe(300);
        // Le mandataire qui proxifie /api/ est au défaut de nginx, 60 s : on reste loin devant
        expect(duree).toBeLessThan(60000);
        console.log(`--> [durée] 300 fichiers importés en ${duree} ms`);
    });
});
