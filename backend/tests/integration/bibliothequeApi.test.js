import { verifierRefusDepot } from "../helpers/fichiers.js";
import { jest } from "@jest/globals";
import { anonymous, closeDatabase, createUser, loginAs, resetDatabase } from "./helpers/testApp.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { Cours, DocumentBibliotheque, Filiere, NoteDocument, TelechargementDocument } from "../../models/index.js";
import { configurerS3DeTest, installerFauxS3 } from "../helpers/fauxS3.js";

/**
 * BIB-06, l'API des documents (contrat docs/api/bibliotheque.md) : les règles et les formats, vus
 * par HTTP sur une seule école. Le dépôt, les filtres, la note, la modération, le lien signé et le
 * retrait y sont éprouvés ; l'isolation entre deux écoles a son propre fichier
 * (bibliothequeApiDeuxEcoles.test.js).
 */

jest.setTimeout(180000);

const PDF = Buffer.from("%PDF-1.7\nsupport de test\n");
const TROP_GROS = Buffer.alloc(20 * 1024 * 1024 + 2048, 0x78);
let retirerConfiguration;
let faux;
let filiere;
let autreFiliere;
let cours;
let coursAutre;
const comptes = {};

const deposer = (client, { nom = "cours.pdf", titre = "Support", type = "cours", id_cours = cours.id_cours, ...autres } = {}, contenu = PDF, typeMime = "application/pdf") => {
    const parametres = new URLSearchParams({ nom, titre, type, id_cours: String(id_cours) });
    for (const [cle, valeur] of Object.entries(autres)) parametres.set(cle, String(valeur));
    return client.agent
        .post(`/api/bibliotheque/documents?${parametres}`)
        .set("X-CSRF-Token", client.csrf)
        .set("Content-Type", typeMime)
        .send(contenu);
};

beforeAll(async () => {
    retirerConfiguration = configurerS3DeTest();
    await resetDatabase();
    filiere = await Filiere.create({ code_filiere: "API-A", nom_filiere: "Filière A" });
    autreFiliere = await Filiere.create({ code_filiere: "API-B", nom_filiere: "Filière B" });
    const commun = { niveau: "1A", volume_horaire: 20, type_cours: "CM", semestre: "S1" };
    cours = await Cours.create({ code_cours: "API-101", nom_cours: "Algorithmique", ...commun, id_filiere: filiere.id_filiere });
    coursAutre = await Cours.create({ code_cours: "API-102", nom_cours: "Réseaux", ...commun, id_filiere: autreFiliere.id_filiere });

    for (const [role, cle] of [["enseignant", "enseignant"], ["etudiant", "etudiant"], ["etudiant", "etudiant2"], ["admin", "admin"]]) {
        comptes[cle] = await createUser(role, { nom: cle });
        comptes[cle] = await loginAs(comptes[cle]);
    }
});

afterAll(async () => {
    retirerConfiguration();
    await closeDatabase();
});

beforeEach(async () => {
    faux = installerFauxS3();
    await resetRateLimiters();
    await DocumentBibliotheque.destroy({ where: {} });
});

afterEach(() => faux?.retirer());

describe("dépôt", () => {
    test("un enseignant publie : cours, poids, empreinte et fichier sous le préfixe de l'école", async () => {
        const reponse = await deposer(comptes.enseignant, { titre: "Arbres binaires", annee_concernee: 2026, description: "Cours et exercices." });
        expect(reponse.status).toBe(201);
        expect(reponse.body).toMatchObject({
            titre: "Arbres binaires",
            statut: "publie",
            portee: "ecole",
            mine: true,
            annee_concernee: 2026,
            description: "Cours et exercices.",
            cours: { id_cours: cours.id_cours, code_cours: "API-101", nom_cours: "Algorithmique", nom_filiere: "Filière A" },
            auteur: { nom: "enseignant" },
            fichier: { nom: "cours.pdf", type_mime: "application/pdf", taille: PDF.length },
            note: { moyenne: 0, nombre: 0, ma_note: null },
            telechargements: 0,
        });
        expect(reponse.body.fichier.empreinte_sha256).toMatch(/^[0-9a-f]{64}$/);
        expect(faux.objets.has(`planner/ecoles/defaut/bibliotheque/${reponse.body.uid}`)).toBe(true);
    });

    test("un étudiant attend la modération : il le voit, un autre étudiant non, l'enseignant oui", async () => {
        const depose = await deposer(comptes.etudiant, { titre: "Fiche de révision" });
        expect(depose.status).toBe(201);
        expect(depose.body.statut).toBe("en_attente");

        expect((await comptes.etudiant.get(`/api/bibliotheque/documents/${depose.body.uid}`)).status).toBe(200);
        expect((await comptes.etudiant2.get(`/api/bibliotheque/documents/${depose.body.uid}`)).status).toBe(404);
        expect((await comptes.enseignant.get(`/api/bibliotheque/documents/${depose.body.uid}`)).status).toBe(200);

        const liste = (await comptes.etudiant2.get("/api/bibliotheque/documents")).body;
        expect(liste.data).toEqual([]);
    });

    test("champs invalides : 400 ; type inconnu : 415, faux format : 400 ; au-delà de 20 Mo : 413", async () => {
        const sansTitre = await deposer(comptes.enseignant, { titre: "  " });
        expect(sansTitre.status).toBe(400);
        expect(sansTitre.body.code).toBe("REQUETE_INVALIDE");

        expect((await deposer(comptes.enseignant, { type: "roman" })).status).toBe(400);
        expect((await deposer(comptes.enseignant, { annee_concernee: 1990 })).status).toBe(400);
        expect((await deposer(comptes.enseignant, { id_cours: cours.id_cours + 500 })).status).toBe(400);

        const mauvaisType = await comptes.enseignant.agent
            .post(`/api/bibliotheque/documents?${new URLSearchParams({ nom: "x.txt", titre: "Texte", type: "cours", id_cours: String(cours.id_cours) })}`)
            .set("X-CSRF-Token", comptes.enseignant.csrf)
            .set("Content-Type", "text/plain")
            .send("du texte");
        expect(mauvaisType.status).toBe(415);

        expect((await deposer(comptes.enseignant, {}, Buffer.from("pas un pdf"))).status).toBe(400);
        await verifierRefusDepot((contenu, typeMime, nom) => deposer(comptes.enseignant, { nom }, contenu, typeMime), { tailleMax: 20 * 1024 * 1024 });

        const gros = await deposer(comptes.enseignant, { titre: "Énorme" }, TROP_GROS);
        expect(gros.status).toBe(413);
        expect(gros.body.code).toBe("TROP_VOLUMINEUX");
        expect(faux.objets.size).toBe(0);
    });
});

describe("liste, filtres et recherche", () => {
    beforeEach(async () => {
        await deposer(comptes.enseignant, { titre: "Arbres binaires", type: "cours", annee_concernee: 2026, description: "Structures" });
        await deposer(comptes.enseignant, { titre: "Tri rapide", type: "td", annee_concernee: 2025 });
        await deposer(comptes.enseignant, { titre: "Réseaux locaux", type: "examen", id_cours: coursAutre.id_cours });
    });

    test("le poids de chaque document est dans la liste, sans rien télécharger", async () => {
        const liste = (await comptes.etudiant.get("/api/bibliotheque/documents")).body;
        expect(liste.data).toHaveLength(3);
        expect(liste.data[0].fichier.taille).toBe(PDF.length);
        expect(liste.pagination).toMatchObject({ page: 1, limit: 12, total: 3, totalPages: 1, hasNext: false, hasPrev: false });
    });

    test("recherche sur le titre, filtre par type, par filière, par année et tri", async () => {
        expect((await comptes.etudiant.get("/api/bibliotheque/documents?q=arbres")).body.data.map((d) => d.titre)).toEqual(["Arbres binaires"]);
        expect((await comptes.etudiant.get("/api/bibliotheque/documents?q=structures")).body.data.map((d) => d.titre)).toEqual(["Arbres binaires"]);
        expect((await comptes.etudiant.get("/api/bibliotheque/documents?type=td")).body.data.map((d) => d.titre)).toEqual(["Tri rapide"]);
        expect((await comptes.etudiant.get(`/api/bibliotheque/documents?id_filiere=${autreFiliere.id_filiere}`)).body.data.map((d) => d.titre)).toEqual(["Réseaux locaux"]);
        expect((await comptes.etudiant.get("/api/bibliotheque/documents?annee=2025")).body.data.map((d) => d.titre)).toEqual(["Tri rapide"]);
        expect((await comptes.etudiant.get("/api/bibliotheque/documents?tri=titre")).body.data.map((d) => d.titre)).toEqual(["Arbres binaires", "Réseaux locaux", "Tri rapide"]);
        expect((await comptes.etudiant.get("/api/bibliotheque/documents?tri=note")).status).toBe(200);
    });

    test("une valeur de filtre hors table est un 400, une pagination aussi", async () => {
        expect((await comptes.etudiant.get("/api/bibliotheque/documents?type=roman")).status).toBe(400);
        expect((await comptes.etudiant.get("/api/bibliotheque/documents?tri=hasard")).status).toBe(400);
        expect((await comptes.etudiant.get("/api/bibliotheque/documents?limit=51")).status).toBe(400);
        expect((await comptes.etudiant.get("/api/bibliotheque/documents?page=0")).status).toBe(400);
        expect((await comptes.etudiant.get("/api/bibliotheque/documents?q=a")).status).toBe(400);
    });

    test("la pagination découpe sans doublon", async () => {
        const page1 = (await comptes.etudiant.get("/api/bibliotheque/documents?limit=2")).body;
        const page2 = (await comptes.etudiant.get("/api/bibliotheque/documents?limit=2&page=2")).body;
        expect(page1.data).toHaveLength(2);
        expect(page1.pagination).toMatchObject({ total: 3, hasNext: true, hasPrev: false });
        expect(page2.data).toHaveLength(1);
        expect(page2.pagination).toMatchObject({ total: 3, hasNext: false, hasPrev: true });
    });

    test("?statut= ne lève pas le filtre des documents publiés", async () => {
        await deposer(comptes.etudiant, { titre: "Brouillon" });
        const liste = (await comptes.etudiant.get("/api/bibliotheque/documents?statut=en_attente")).body;
        expect(liste.data.map((d) => d.titre)).not.toContain("Brouillon");
        expect(liste.pagination.total).toBe(3);
    });
});

describe("mes dépôts", () => {
    test("les siens, tous statuts, et rien d'autre", async () => {
        await deposer(comptes.etudiant, { titre: "Le mien" });
        await deposer(comptes.etudiant2, { titre: "Celui de l'autre" });
        const miens = (await comptes.etudiant.get("/api/bibliotheque/mes-depots")).body;
        expect(miens.data.map((d) => [d.titre, d.statut, d.mine])).toEqual([["Le mien", "en_attente", true]]);
        const filtres = (await comptes.etudiant.get("/api/bibliotheque/mes-depots?statut=en_attente")).body;
        expect(filtres.pagination.total).toBe(1);
        expect((await comptes.etudiant.get("/api/bibliotheque/mes-depots?statut=perdu")).status).toBe(400);
    });
});

describe("note de 1 à 5", () => {
    test("une note par compte, la moyenne et le nombre recalculés", async () => {
        const { body: document } = await deposer(comptes.enseignant, { titre: "Noté" });

        const premiere = await comptes.etudiant.send("put", `/api/bibliotheque/documents/${document.uid}/note`, { note: 4 });
        expect(premiere.status).toBe(200);
        expect(premiere.body.note).toEqual({ moyenne: 4, nombre: 1, ma_note: 4 });

        const remplacee = await comptes.etudiant.send("put", `/api/bibliotheque/documents/${document.uid}/note`, { note: 2 });
        expect(remplacee.body.note).toEqual({ moyenne: 2, nombre: 1, ma_note: 2 });

        const seconde = await comptes.admin.send("put", `/api/bibliotheque/documents/${document.uid}/note`, { note: 5 });
        expect(seconde.body.note).toEqual({ moyenne: 3.5, nombre: 2, ma_note: 5 });

        const detail = (await comptes.etudiant.get(`/api/bibliotheque/documents/${document.uid}`)).body;
        expect(detail.note).toEqual({ moyenne: 3.5, nombre: 2, ma_note: 2 });
    });

    test("ni son propre document, ni un dépôt en attente, ni une note hors de 1 à 5", async () => {
        const { body: document } = await deposer(comptes.enseignant, { titre: "Le sien" });
        expect((await comptes.enseignant.send("put", `/api/bibliotheque/documents/${document.uid}/note`, { note: 5 })).status).toBe(409);

        const { body: attente } = await deposer(comptes.etudiant, { titre: "En attente" });
        expect((await comptes.etudiant.send("put", `/api/bibliotheque/documents/${attente.uid}/note`, { note: 5 })).status).toBe(409);

        for (const note of [0, 6, 2.5, "bon"]) {
            expect((await comptes.etudiant.send("put", `/api/bibliotheque/documents/${document.uid}/note`, { note })).status).toBe(400);
        }
        expect(await NoteDocument.count()).toBe(0);
    });
});

describe("modération", () => {
    test("réservée aux enseignants et à l'administration", async () => {
        const { body: attente } = await deposer(comptes.etudiant, { titre: "À modérer" });
        expect((await comptes.etudiant.get("/api/bibliotheque/moderation")).status).toBe(403);
        expect((await comptes.etudiant.send("post", `/api/bibliotheque/documents/${attente.uid}/moderation`, { decision: "publier" })).status).toBe(403);

        const file = (await comptes.enseignant.get("/api/bibliotheque/moderation")).body;
        expect(file.data.map((d) => d.titre)).toEqual(["À modérer"]);
        expect((await comptes.admin.get("/api/bibliotheque/moderation")).status).toBe(200);
    });

    test("refuser exige un motif, une seconde décision répond 409, l'auteur lit le motif", async () => {
        const { body: attente } = await deposer(comptes.etudiant, { titre: "À refuser" });
        expect((await comptes.enseignant.send("post", `/api/bibliotheque/documents/${attente.uid}/moderation`, { decision: "refuser" })).status).toBe(400);
        expect((await comptes.enseignant.send("post", `/api/bibliotheque/documents/${attente.uid}/moderation`, { decision: "peut-être" })).status).toBe(400);

        const refus = await comptes.enseignant.send("post", `/api/bibliotheque/documents/${attente.uid}/moderation`, { decision: "refuser", motif: "Hors sujet" });
        expect(refus.status).toBe(200);
        expect(refus.body).toMatchObject({ statut: "refuse", motif_refus: "Hors sujet" });
        expect(refus.body.modere_le).not.toBeNull();

        expect((await comptes.enseignant.send("post", `/api/bibliotheque/documents/${attente.uid}/moderation`, { decision: "publier" })).status).toBe(409);

        const vu = (await comptes.etudiant.get(`/api/bibliotheque/documents/${attente.uid}`)).body;
        expect(vu).toMatchObject({ statut: "refuse", motif_refus: "Hors sujet", mine: true });
        expect((await comptes.etudiant2.get(`/api/bibliotheque/documents/${attente.uid}`)).status).toBe(404);
    });
});

describe("téléchargement et retrait", () => {
    test("lien signé de 5 minutes, poids, empreinte, journal sans IP et compteur", async () => {
        const { body: document } = await deposer(comptes.enseignant, { titre: "À télécharger" });
        const reponse = await comptes.etudiant.get(`/api/bibliotheque/documents/${document.uid}/telechargement`);
        expect(reponse.status).toBe(200);
        expect(reponse.headers["cache-control"]).toBe("no-store");
        expect(reponse.body).toMatchObject({ expire_dans: 300, nom: "cours.pdf", type_mime: "application/pdf", taille: PDF.length });
        expect(reponse.body.empreinte_sha256).toMatch(/^[0-9a-f]{64}$/);
        expect(new URL(reponse.body.url).pathname).toBe(`/planner/ecoles/defaut/bibliotheque/${document.uid}`);

        const journal = await TelechargementDocument.findAll({ raw: true });
        expect(journal).toHaveLength(1);
        expect(journal[0].id_user).toBe(comptes.etudiant.user.id_user);
        expect((await DocumentBibliotheque.findOne({ where: { uid: document.uid } })).telechargements).toBe(1);
    });

    test("l'auteur retire ; un autre compte reçoit 404 ; l'administration retire tout", async () => {
        const { body: document } = await deposer(comptes.enseignant, { titre: "À retirer" });
        expect((await comptes.etudiant.agent.delete(`/api/bibliotheque/documents/${document.uid}`).set("X-CSRF-Token", comptes.etudiant.csrf)).status).toBe(404);
        expect(await DocumentBibliotheque.count()).toBe(1);

        expect((await comptes.enseignant.agent.delete(`/api/bibliotheque/documents/${document.uid}`).set("X-CSRF-Token", comptes.enseignant.csrf)).status).toBe(204);
        expect(await DocumentBibliotheque.count()).toBe(0);
        expect(faux.objets.size).toBe(0);

        const { body: autre } = await deposer(comptes.enseignant, { titre: "Retiré par l'administration" });
        expect((await comptes.admin.agent.delete(`/api/bibliotheque/documents/${autre.uid}`).set("X-CSRF-Token", comptes.admin.csrf)).status).toBe(204);
        expect(await DocumentBibliotheque.count()).toBe(0);
    });

    test("un uid inconnu ou mal formé répond 404 partout", async () => {
        const { body: document } = await deposer(comptes.enseignant, { titre: "Réel" });
        const inconnu = "9b2f3c4d-5e6f-7a8b-9c0d-1e2f3a4b5c6d";
        for (const uid of [inconnu, "pas-un-uid"]) {
            expect((await comptes.etudiant.get(`/api/bibliotheque/documents/${uid}`)).status).toBe(404);
            expect((await comptes.etudiant.get(`/api/bibliotheque/documents/${uid}/telechargement`)).status).toBe(404);
            expect((await comptes.enseignant.send("post", `/api/bibliotheque/documents/${uid}/moderation`, { decision: "publier" })).status).toBe(404);
            expect((await comptes.etudiant.send("put", `/api/bibliotheque/documents/${uid}/note`, { note: 4 })).status).toBe(404);
            expect((await comptes.enseignant.agent.delete(`/api/bibliotheque/documents/${uid}`).set("X-CSRF-Token", comptes.enseignant.csrf)).status).toBe(404);
        }
        expect(await DocumentBibliotheque.count()).toBe(1);
        expect(document.statut).toBe("publie");
    });
});

describe("accès", () => {
    test("sans compte, aucune route ne répond", async () => {
        const sansCompte = anonymous();
        expect((await sansCompte.get("/api/bibliotheque/documents")).status).toBe(401);
        expect((await sansCompte.get("/api/bibliotheque/moderation")).status).toBe(401);
    });
});
