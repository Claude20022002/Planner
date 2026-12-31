/** Dépôts natifs, documents privés et cycle des supports sans StudyLib. */
import http from "node:http";
import { S3RequestPresigner } from "@aws-sdk/s3-request-presigner";
import { jest } from "@jest/globals";
import app from "../../app.js";
import { closeDatabase, loginAs, resetDatabase } from "./helpers/testApp.js";
import { creerClasseCours } from "./helpers/classeCours.js";
import { MODE_NATIF, MODE_STUDYLIB, reglerStockageCours } from "./helpers/modesCours.js";
import { depotsNatifsEnCours } from "../../services/cours/depotSupport.js";
import { creerPdf } from "../helpers/supports.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { ConfigurationEtablissement, Cours, DocumentBibliotheque, SectionCours, SupportCours } from "../../models/index.js";

jest.setTimeout(180000);
const PDF = creerPdf([["Support natif"]]);
const PNG = Buffer.from("89504e470d0a1a0a0000000d49484452", "hex");
let classe, prof, serveur;
const mode = MODE_NATIF;

const deposer = (client, url, { titre = "Chapitre", contenu = PDF, nom = "chapitre.pdf", type = "application/pdf" } = {}) =>
    client.agent.post(url).set("X-CSRF-Token", client.csrf).field("title", titre).attach("file", contenu, { filename: nom, contentType: type });
const compter = async () => ({ documents: await DocumentBibliotheque.count(), supports: await SupportCours.count(), objets: mode.s3.objets.size });
const deposerBibliotheque = (client, titre) =>
    client.agent.post(`/api/bibliotheque/documents?${new URLSearchParams({ nom: "biblio.pdf", titre, type: "cours", id_cours: String(classe.fixture.cours.id_cours) })}`)
        .set("X-CSRF-Token", client.csrf).set("Content-Type", "application/pdf").send(PDF);
const bibliothequeOuverte = (actif) => ConfigurationEtablissement.update({ bibliotheque_active: actif }, { where: { id: 1 } });

/** Requête dont on peut suspendre le corps pour vérifier une réponse anticipée. */
const suspendus = [];
const requeteBrute = (chemin, entetes, morceau) => {
    const requete = http.request({ port: serveur.address().port, path: chemin, method: "POST", headers: entetes });
    const reponse = new Promise((resoudre) => {
        requete.on("response", (res) => {
            let texte = "";
            res.setEncoding("utf8").on("data", (fragment) => { texte += fragment; });
            res.on("end", () => {
                resoudre({ statut: res.statusCode, connexion: res.headers.connection, texte });
                requete.destroy();
            });
        });
        requete.on("close", () => resoudre({ statut: "coupé" }));
        requete.on("error", (erreur) => resoudre({ statut: erreur.message }));
    });
    requete.setTimeout(8_000, () => requete.destroy(new Error("Aucune réponse au dépôt suspendu après 8 s")));
    requete.write(morceau);
    suspendus.push(requete);
    return { reponse, couper: () => requete.destroy(), finir: (suite) => requete.end(suite) };
};

beforeAll(async () => {
    await resetDatabase();
    classe = await creerClasseCours();
    mode.installer();
    serveur = app.listen(0);
});
beforeEach(async () => {
    await resetRateLimiters();
    prof = await loginAs(classe.prof);
});
afterAll(async () => {
    if (serveur) {
        expect(mode.studylib).toEqual([]);
        mode.retirer();
        serveur.close();
    }
    await closeDatabase();
});
afterEach(() => suspendus.splice(0).forEach((requete) => requete.destroy()));

describe("Dépôt natif", () => {
    test("le fichier devient un document de classe, sous le préfixe de l'école, absent de la Bibliothèque", async () => {
        const res = await deposer(prof, `${classe.base}/fichiers`, { titre: "Chapitre 1" });
        expect(res.status).toBe(201);
        const document = await DocumentBibliotheque.findOne({ where: { uid: res.body.id_document } });
        expect(document).toMatchObject({ portee: "classe", statut: "publie", type: "cours", id_cours: classe.fixture.cours.id_cours, taille: PDF.length, id_user_auteur: classe.prof.id_user });
        expect(document.cle_fichier).toMatch(new RegExp(`^ecoles/[a-z0-9-]+/bibliotheque/${document.uid}$`));
        expect(mode.s3.objets.get(`planner/${document.cle_fichier}`).contenu.equals(PDF)).toBe(true);
        expect((await prof.get(`/api/bibliotheque/documents/${document.uid}`)).status).toBe(404);
        expect((await prof.get("/api/bibliotheque/documents?q=Chapitre")).body.data).toEqual([]);
    });

    test("régression 400 : type refusé, contenu d'un autre type, fichier ou titre en double, corps compressé ; rien n'est écrit", async () => {
        const avant = await compter();
        expect((await deposer(prof, `${classe.base}/fichiers`, { contenu: PNG, nom: "a.png", type: "image/png" })).status).toBe(400);
        expect((await deposer(prof, `${classe.base}/fichiers`, { contenu: PNG, nom: "a.pdf" })).status).toBe(400);
        // Type que utils/fichiers.js ne connaît pas : 415 avant S6, 400 depuis
        expect((await deposer(prof, `${classe.base}/fichiers`, { contenu: Buffer.from("notes"), nom: "a.txt", type: "text/plain" })).status).toBe(400);
        const doubleFichier = await prof.agent.post(`${classe.base}/fichiers`).set("X-CSRF-Token", prof.csrf).attach("file", PDF, "a.pdf").attach("file", PDF, "b.pdf");
        expect(doubleFichier.status).toBe(400);
        const doubleTitre = await prof.agent.post(`${classe.base}/fichiers`).set("X-CSRF-Token", prof.csrf).field("title", "a").field("title", "b").attach("file", PDF, "a.pdf");
        expect(doubleTitre.status).toBe(400);
        const compresse = await deposer(prof, `${classe.base}/fichiers`).set("Content-Encoding", "gzip");
        expect(compresse.status).toBe(400);
        expect(await compter()).toEqual(avant);
    });

    test("longueur : absente 411, annoncée trop grande 413 sans lecture, fichier de plus de 20 Mo 413", async () => {
        mode.releverAppels();
        const entetes = { Cookie: `${prof.accessCookie}; csrf_token=${prof.csrf}`, "X-CSRF-Token": prof.csrf, "Content-Type": "multipart/form-data; boundary=x" };
        const chemin = `${classe.base}/fichiers`;
        expect(await requeteBrute(chemin, { ...entetes, "Transfer-Encoding": "chunked" }, "--x\r\n").reponse).toMatchObject({ statut: 411 });
        expect(await requeteBrute(chemin, { ...entetes, "Content-Length": String(30 * 1024 * 1024) }, "--x\r\n").reponse).toMatchObject({ statut: 413 });
        const gros = Buffer.concat([PDF, Buffer.alloc(20 * 1024 * 1024 + 1 - PDF.length)]);
        expect((await deposer(prof, `${classe.base}/fichiers`, { contenu: gros })).status).toBe(413);
        expect(mode.releverAppels()).toBe(0);
    });

    test("type absent ou octet-stream : le contenu décide ; titre absent : le nom du fichier", async () => {
        const res = await prof.agent.post(`${classe.base}/fichiers`).set("X-CSRF-Token", prof.csrf).attach("file", PDF, { filename: "td_reseaux.pdf", contentType: "application/octet-stream" });
        expect(res.status).toBe(201);
        expect(res.body).toMatchObject({ titre: "td reseaux", type_mime: "application/pdf" });
    });

    test("panne du stockage : 502 ; panne de la base après l'écriture : le fichier est effacé ; rien ne reste", async () => {
        const avant = await compter();
        mode.s3.panne(true);
        expect((await deposer(prof, `${classe.base}/fichiers`)).status).toBe(502);
        mode.s3.panne(false);
        const espion = jest.spyOn(SupportCours, "create").mockRejectedValueOnce(new Error("panne SQL"));
        expect((await deposer(prof, `${classe.base}/fichiers`)).status).toBe(500);
        espion.mockRestore();
        expect(await compter()).toEqual(avant);
        expect(mode.s3.appels.at(-1).type).toBe("DeleteObjectCommand");
    });

    test("deux premiers dépôts simultanés dans une classe vide ne créent qu'une section « Général »", async () => {
        const [autre, admin] = [await loginAs(classe.profTd2), await loginAs(classe.admin)];
        const base = `/api/classes/${classe.fixture.cours.id_cours}/${classe.td2.id_groupe}`;
        const [a, b] = await Promise.all([deposer(autre, `${base}/fichiers`, { titre: "A" }), deposer(admin, `${base}/fichiers`, { titre: "B" })]);
        expect([a.status, b.status]).toEqual([201, 201]);
        expect(await SectionCours.count({ where: { id_groupe: classe.td2.id_groupe } })).toBe(1);
        expect(a.body.id_section).toBe(b.body.id_section);
    });
});

/** Dépôt dont le corps reste à moitié envoyé : la place est prise, la lecture attend la suite. */
const depotSuspendu = (client = prof) => {
    const frontiere = "borne-question-8-7d1f0c9a";
    const tete = `--${frontiere}\r\nContent-Disposition: form-data; name="title"\r\n\r\nSuspendu\r\n--${frontiere}\r\nContent-Disposition: form-data; name="file"; filename="s.pdf"\r\nContent-Type: application/pdf\r\n\r\n`;
    const corps = Buffer.concat([Buffer.from(tete), PDF, Buffer.from(`\r\n--${frontiere}--\r\n`)]);
    const entetes = { Cookie: `${client.accessCookie}; csrf_token=${client.csrf}`, "X-CSRF-Token": client.csrf, "Content-Type": `multipart/form-data; boundary=${frontiere}`, "Content-Length": String(corps.length) };
    const requete = requeteBrute(`${classe.base}/fichiers`, entetes, corps.subarray(0, 100));
    return { ...requete, finir: () => requete.finir(corps.subarray(100)) };
};
/** Attend que le compteur des dépôts natifs en cours vaille `n` (2 s au plus). */
const attendrePlaces = async (n) => {
    for (let essai = 0; essai < 200 && depotsNatifsEnCours() !== n; essai += 1) await new Promise((r) => setTimeout(r, 10));
    expect(depotsNatifsEnCours()).toBe(n);
};

describe("Borne des dépôts natifs en cours (question 8)", () => {
    test("un corps natif à l'arrêt reçoit le 408 JSON et rend sa place sans écrire", async () => {
        const avant = await compter();
        const programmer = setTimeout;
        const chronometre = jest.spyOn(globalThis, "setTimeout")
            .mockImplementation((rappel, ms, ...args) => programmer(rappel, ms === 120_000 ? 100 : ms, ...args));
        try {
            const { statut, connexion, texte } = await depotSuspendu().reponse;
            expect({ statut, connexion }).toEqual({ statut: 408, connexion: "close" });
            expect(JSON.parse(texte)).toEqual({ message: "L’envoi du support s’est interrompu. Réessayez quand la connexion est stable.", code: "DELAI_LECTURE_DEPOT" });
        } finally {
            chronometre.mockRestore();
        }
        await attendrePlaces(0);
        expect(await compter()).toEqual(avant);
        expect((await deposer(prof, `${classe.base}/fichiers`)).status).toBe(201);
        await attendrePlaces(0);
    });
    test("un troisième dépôt pendant deux lectures reçoit 429 sans rien écrire ; coupure et succès rendent la place", async () => {
        const [admin, tiers] = [await loginAs(classe.admin), await loginAs(classe.profTd2)];
        const baseTiers = `/api/classes/${classe.fixture.cours.id_cours}/${classe.td2.id_groupe}`;
        const [a, b] = [depotSuspendu(), depotSuspendu(admin)];
        await attendrePlaces(2);
        const avant = await compter();
        mode.releverAppels();
        const troisieme = await deposer(tiers, `${baseTiers}/fichiers`);
        expect(troisieme.status).toBe(429);
        expect(troisieme.body).toMatchObject({ message: "Trop de dépôts en cours sur le serveur : réessayez dans une minute.", code: "DEPOTS_EN_COURS" });
        expect(troisieme.headers["retry-after"]).toBeUndefined();
        expect(await compter()).toEqual(avant);
        expect(mode.releverAppels()).toBe(0);
        a.couper();
        await attendrePlaces(1);
        expect(await compter()).toEqual(avant);
        b.finir();
        expect(await b.reponse).toMatchObject({ statut: 201 });
        await attendrePlaces(0);
        expect((await deposer(prof, `${classe.base}/fichiers`)).status).toBe(201);
        await attendrePlaces(0);
    });

    test("la place revient après un refus 400, un 413 lu et une erreur passée par next(err)", async () => {
        expect((await deposer(prof, `${classe.base}/fichiers`, { contenu: PNG, nom: "a.png", type: "image/png" })).status).toBe(400);
        await attendrePlaces(0);
        const gros = Buffer.concat([PDF, Buffer.alloc(20 * 1024 * 1024 + 1 - PDF.length)]);
        expect((await deposer(prof, `${classe.base}/fichiers`, { contenu: gros })).status).toBe(413);
        await attendrePlaces(0);
        const espion = jest.spyOn(SupportCours, "create").mockRejectedValueOnce(new Error("panne SQL"));
        expect((await deposer(prof, `${classe.base}/fichiers`)).status).toBe(500);
        espion.mockRestore();
        await attendrePlaces(0);
        const admin = await loginAs(classe.admin);
        const [x, y] = await Promise.all([deposer(prof, `${classe.base}/fichiers`), deposer(admin, `${classe.base}/fichiers`)]);
        expect([x.status, y.status]).toEqual([201, 201]);
    });

    test("un compte n'a qu'un dépôt à la fois : son second est refusé, une autre personne dépose", async () => {
        const admin = await loginAs(classe.admin);
        const lent = depotSuspendu();
        await attendrePlaces(1);
        const second = await deposer(prof, `${classe.base}/fichiers`);
        expect(second.status).toBe(429);
        expect(second.body.code).toBe("DEPOT_DEJA_EN_COURS");
        expect((await deposer(admin, `${classe.base}/fichiers`)).status).toBe(201);
        lent.couper();
        await attendrePlaces(0);
        expect((await deposer(prof, `${classe.base}/fichiers`)).status).toBe(201);
        await attendrePlaces(0);
    });

    test("chemin historique : aucune place prise, jamais ce 429", async () => {
        const [a, b] = [depotSuspendu(), depotSuspendu(await loginAs(classe.admin))];
        await attendrePlaces(2);
        MODE_STUDYLIB.installer();
        try {
            const historique = await deposer(prof, `${classe.base}/fichiers`, { titre: "Par StudyLib" });
            expect(historique.status).toBe(201);
            expect(MODE_STUDYLIB.releverAppels()).toBe(1);
            expect(depotsNatifsEnCours()).toBe(2);
        } finally {
            MODE_STUDYLIB.retirer();
            mode.pieger();
        }
        a.couper();
        b.couper();
        await attendrePlaces(0);
    });
});

describe("Cycle des documents natifs", () => {
    afterEach(() => jest.restoreAllMocks());
    test("épingler un document publié ; régression 409 : la Bibliothèque ne le retire pas tant qu'il est épinglé", async () => {
        const depot = await deposerBibliotheque(prof, "Cours de réseaux");
        expect(depot.status).toBe(201);
        const prive = (await deposer(prof, `${classe.base}/fichiers`, { titre: "Réseaux privé" })).body;
        const trouves = await prof.get(`${classe.base}/bibliotheque?q=${encodeURIComponent("réseaux")}`);
        expect(trouves.body).toEqual([{ id: depot.body.uid, titre: "Cours de réseaux", type: "cours", type_mime: "application/pdf", module: { code: classe.fixture.cours.code_cours } }]);
        expect((await prof.send("post", `${classe.base}/bibliotheque`, { id_document: prive.id_document })).status).toBe(404);

        const epingle = await prof.send("post", `${classe.base}/bibliotheque`, { id_document: depot.body.uid });
        expect(epingle.status).toBe(201);
        expect(epingle.body).toMatchObject({ titre: "Cours de réseaux", dans_bibliotheque: true, taille: PDF.length });
        expect((await (await loginAs(classe.etuTd1)).get(`/api/supports-cours/${epingle.body.id_support}/ouvrir`)).status).toBe(200);

        const retrait = await prof.agent.delete(`/api/bibliotheque/documents/${depot.body.uid}`).set("X-CSRF-Token", prof.csrf);
        expect(retrait.status).toBe(409);
        expect(await DocumentBibliotheque.count({ where: { uid: depot.body.uid } })).toBe(1);
        expect((await prof.send("delete", `/api/supports-cours/${epingle.body.id_support}`)).status).toBe(204);
        expect(await DocumentBibliotheque.count({ where: { uid: depot.body.uid } })).toBe(1);
        expect((await prof.agent.delete(`/api/bibliotheque/documents/${depot.body.uid}`).set("X-CSRF-Token", prof.csrf)).status).toBe(204);
    });

    test("épinglage et retrait simultanés : jamais les deux", async () => {
        const depot = await deposerBibliotheque(prof, "Course");
        const [epingle, retrait] = await Promise.all([
            prof.send("post", `${classe.base}/bibliotheque`, { id_document: depot.body.uid }),
            prof.agent.delete(`/api/bibliotheque/documents/${depot.body.uid}`).set("X-CSRF-Token", prof.csrf),
        ]);
        expect([[201, 409], [404, 204]]).toContainEqual([epingle.status, retrait.status]);
    });

    test("publier un document de classe : il entre dans la Bibliothèque, et le retrait du support le garde", async () => {
        const support = (await deposer(prof, `${classe.base}/fichiers`, { titre: "À publier" })).body;
        const publie = await prof.send("post", `/api/supports-cours/${support.id_support}/publier`);
        expect(publie.status).toBe(200);
        expect(publie.body.dans_bibliotheque).toBe(true);
        expect((await prof.get(`/api/bibliotheque/documents/${support.id_document}`)).body).toMatchObject({ portee: "ecole", statut: "publie" });
        expect((await prof.send("post", `/api/supports-cours/${support.id_support}/publier`)).status).toBe(409);
        expect((await prof.send("delete", `/api/supports-cours/${support.id_support}`)).status).toBe(204);
        expect(await DocumentBibliotheque.count({ where: { uid: support.id_document } })).toBe(1);
    });

    test("le retrait du dernier support d'un document privé efface le document et son fichier", async () => {
        const support = (await deposer(prof, `${classe.base}/fichiers`, { titre: "Brouillon" })).body;
        const { cle_fichier: cle } = await DocumentBibliotheque.findOne({ where: { uid: support.id_document } });
        expect((await prof.send("delete", `/api/supports-cours/${support.id_support}`)).status).toBe(204);
        expect(await DocumentBibliotheque.count({ where: { uid: support.id_document } })).toBe(0);
        expect(mode.s3.objets.has(`planner/${cle}`)).toBe(false);
    });

    test("ouverture refusée sans signer : document d'un autre cours, document de classe refusé, document de l'école dépublié", async () => {
        const support = (await deposer(prof, `${classe.base}/fichiers`, { titre: "Hors cours" })).body;
        const autreCours = await Cours.create({ code_cours: "AUTRE-1", nom_cours: "Autre", niveau: "1A", volume_horaire: 10, type_cours: "CM", semestre: "S1", id_filiere: classe.fixture.filiere.id_filiere });
        const url = `/api/supports-cours/${support.id_support}/ouvrir`;
        await DocumentBibliotheque.update({ id_cours: autreCours.id_cours }, { where: { uid: support.id_document } });
        expect((await prof.get(url)).status).toBe(404);
        await DocumentBibliotheque.update({ id_cours: classe.fixture.cours.id_cours, statut: "refuse" }, { where: { uid: support.id_document } });
        const signature = jest.spyOn(S3RequestPresigner.prototype, "presign");
        expect(await prof.get(url)).toMatchObject({ status: 404, body: { message: "Document introuvable" } });
        expect(signature).not.toHaveBeenCalled();
        const depot = await deposerBibliotheque(prof, "Bientôt retiré");
        const epingle = (await prof.send("post", `${classe.base}/bibliotheque`, { id_document: depot.body.uid })).body;
        await DocumentBibliotheque.update({ statut: "refuse" }, { where: { uid: depot.body.uid } });
        expect((await prof.get(`/api/supports-cours/${epingle.id_support}/ouvrir`)).status).toBe(404);
    });
});

describe("Interrupteurs", () => {
    test("Bibliothèque éteinte : dépôt et ouverture de la classe restent, recherche, épinglage et publication répondent 503", async () => {
        await bibliothequeOuverte(false);
        try {
            const support = await deposer(prof, `${classe.base}/fichiers`, { titre: "Hors Bibliothèque" });
            expect(support.status).toBe(201);
            expect((await (await loginAs(classe.etuTd1)).get(`/api/supports-cours/${support.body.id_support}/ouvrir`)).status).toBe(200);
            expect((await prof.get(`${classe.base}/bibliotheque?q=cours`)).status).toBe(503);
            expect((await prof.send("post", `${classe.base}/bibliotheque`, { id_document: support.body.id_document })).status).toBe(503);
            expect((await prof.send("post", `/api/supports-cours/${support.body.id_support}/publier`)).status).toBe(503);
        } finally {
            await bibliothequeOuverte(true);
        }
    });

    test("réglage inconnu : 503 au dépôt et à l'ouverture d'un document, rien n'est écrit ni signé", async () => {
        const support = (await deposer(prof, `${classe.base}/fichiers`, { titre: "Avant le mauvais réglage" })).body;
        const avant = await compter();
        mode.releverAppels();
        const remettre = reglerStockageCours("minio");
        try {
            expect((await deposer(prof, `${classe.base}/fichiers`)).status).toBe(503);
            expect((await prof.get(`/api/supports-cours/${support.id_support}/ouvrir`)).status).toBe(503);
        } finally {
            remettre();
        }
        expect(await compter()).toEqual(avant);
        expect(mode.releverAppels()).toBe(0);
    });
});
