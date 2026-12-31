// Dépôt de fichiers de devoirs et garde de la migration associée.
import { creerCatalogueOle, verifierRefusDepot } from "../helpers/fichiers.js";
import http from "node:http";
import app from "../../app.js";
import { resetDatabase, closeDatabase, createUser, createPlanningFixture, loginAs } from "./helpers/testApp.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { placesRendus } from "../../utils/placesDepot.js";
import { AnneeUniversitaire, Appartenir, CoursComposante, Devoir, DevoirRendu, Enseignement, EnseignementEnseignant, EnseignementGroupe, FichierDevoir, Notification, Periode } from "../../models/index.js";
import { configurerS3DeTest, installerFauxS3 } from "../helpers/fauxS3.js";
import sequelize from "../../config/db.js";
import { down as descendre0101 } from "../../migrations/0101-devoirs-fichier-minio.js";
import { remplacerRoles } from "../../services/habilitations/attribution.js";

/**
 * COU-02, lot a : devoir fichier (MinIO, taille, signature, isolation, retard, note papier).
 * L'interrupteur DEVOIRS_FICHIER_ACTIFS est éteint par défaut ; ce fichier l'ouvre, puis le referme.
 */

const PDF = Buffer.from("%PDF-1.7\n%dossier-2099\n");
const demain = () => new Date(Date.now() + 24 * 3600 * 1000).toISOString();

let enseignant;
let autreEnseignant;
let etudiant;
let camarade;
let etranger;
let fixture;
let faux;
let retirerConfiguration;
let drapeauAvant;

const deposer = (client, url, contenu, type = "application/pdf", nom = "dossier-2099.pdf") =>
    client.agent.put(`${url}?nom=${encodeURIComponent(nom)}`).set("X-CSRF-Token", client.csrf).set("Content-Type", type).send(contenu);

/** Annonce plus de 20 Mo sans les envoyer : le statut n'arrive que si la route répond avant de lire. */
const annoncer = (client, url) => new Promise((resolve, reject) => {
    const serveur = app.listen(0, "127.0.0.1", () => {
        const { port } = serveur.address();
        const cookie = client.agent.jar.getCookies({ domain: "127.0.0.1", path: "/api", secure: false, script: false }).toValueString();
        const demande = http.request({
            port, host: "127.0.0.1", method: "PUT", path: `${url}?nom=gros.pdf`, timeout: 5000,
            headers: { Cookie: cookie, "X-CSRF-Token": client.csrf, "Content-Type": "application/pdf", "Content-Length": 20 * 1024 * 1024 + 1 },
        });
        const finir = (suite, valeur) => {
            demande.destroy();
            serveur.close(() => suite(valeur));
        };
        demande.on("response", (reponse) => finir(resolve, reponse.statusCode));
        demande.on("timeout", () => finir(reject, new Error("La route attend le corps annoncé")));
        demande.on("error", () => {});
        demande.write(PDF);
    });
});

beforeAll(async () => {
    drapeauAvant = process.env.DEVOIRS_FICHIER_ACTIFS;
    process.env.DEVOIRS_FICHIER_ACTIFS = "true";
    retirerConfiguration = configurerS3DeTest();
    await resetDatabase({ reconstruire: true });
    const admin = await createUser("admin");
    enseignant = await createUser("enseignant");
    autreEnseignant = await createUser("enseignant");
    etudiant = await createUser("etudiant", { prenom: "Amina", nom: "Benali" });
    camarade = await createUser("etudiant", { prenom: "Yanis", nom: "Alaoui" });
    etranger = await createUser("etudiant");
    fixture = await createPlanningFixture({ admin, enseignant, etudiant });
    await Appartenir.bulkCreate([
        { id_user_etudiant: camarade.id_user, id_groupe: fixture.groupe.id_groupe },
        { id_user_etudiant: etranger.id_user, id_groupe: fixture.autreGroupe.id_groupe },
    ]);
    const annee = await AnneeUniversitaire.create({ libelle: "2026-2027", date_debut: "2026-09-01", date_fin: "2027-07-31", active: true });
    const periode = await Periode.create({ id_annee: annee.id_annee, code: "S1", date_debut: "2026-09-14", date_fin: "2027-01-22", nb_semaines: 15 });
    const composante = await CoursComposante.create({ id_cours: fixture.cours.id_cours, type: "TD", volume_heures: 21, niveau_groupe: "promotion" });
    const enseignement = await Enseignement.create({ id_composante: composante.id_composante, id_periode: periode.id_periode, heures_prevues: 21 });
    await enseignement.setGroupes([fixture.groupe.id_groupe]);
    await EnseignementEnseignant.create({ id_enseignement: enseignement.id_enseignement, id_user: enseignant.id_user, role: "principal", statut_service: "accepte" });
});

afterAll(async () => {
    if (drapeauAvant === undefined) delete process.env.DEVOIRS_FICHIER_ACTIFS;
    else process.env.DEVOIRS_FICHIER_ACTIFS = drapeauAvant;
    faux?.retirer();
    retirerConfiguration?.();
    await closeDatabase();
});

beforeEach(() => {
    resetRateLimiters();
    faux = installerFauxS3();
});

const corps = () => ({ type: "fichier", titre: "Dossier 2099", consignes: "Rendre un PDF.", id_cours: fixture.cours.id_cours, date_limite: demain() });

describe("migration 0101", () => {
    test("étend sans retirer le BLOB, et la descente refuse dès qu'un fichier MinIO existe", async () => {
        const fichiers = await sequelize.getQueryInterface().describeTable("FichiersDevoirs");
        const rendus = await sequelize.getQueryInterface().describeTable("DevoirsRendus");
        expect(fichiers.contenu).toBeDefined();
        expect(fichiers.contenu.allowNull).toBe(true);
        expect(fichiers.cle_objet).toBeDefined();
        expect(fichiers.empreinte).toBeDefined();
        expect(rendus.mode_rendu).toBeDefined();
        await FichierDevoir.create({ id_devoir: (await Devoir.create({ titre: "x", type: "fichier", id_cours: fixture.cours.id_cours, id_user_enseignant: enseignant.id_user, date_limite: demain() })).id_devoir, nom: "a.pdf", type_mime: "application/pdf", taille: 1, cle_objet: "ecoles/defaut/devoirs/00000000-0000-4000-8000-000000000001", empreinte: "ab".repeat(32), contenu: null });
        await expect(descendre0101({ queryInterface: sequelize.getQueryInterface() })).rejects.toThrow(/0101/);
        const apres = await sequelize.getQueryInterface().describeTable("FichiersDevoirs");
        expect(apres.cle_objet).toBeDefined();
        expect(apres.contenu).toBeDefined();
    });
});

describe("devoir fichier", () => {
    let idDevoir;

    test("l'enseignant le crée dans sa classe ; un autre enseignant non", async () => {
        expect((await (await loginAs(autreEnseignant)).send("post", "/api/devoirs", corps())).status).toBe(403);
        expect((await (await loginAs(etudiant)).send("post", "/api/devoirs", corps())).status).toBe(403);
        // ADM-01 (R87) : le rôle 4 lit, il ne donne pas
        const admin = await createUser("admin");
        const ped = await createUser("enseignant");
        await remplacerRoles(admin, ped.id_user, { roles: ["resp_pedagogique"], portees: [{ role: "resp_pedagogique", type: "ecole" }] });
        expect((await (await loginAs(ped)).send("post", "/api/devoirs", corps())).status).toBe(403);
        const res = await (await loginAs(enseignant)).send("post", "/api/devoirs", corps());
        expect(res.status).toBe(201);
        expect(res.body.devoir).toMatchObject({ titre: "Dossier 2099", type: "fichier", id_cours: fixture.cours.id_cours });
        idDevoir = res.body.devoir.id;
        const notifs = await Notification.findAll({ where: { titre: "Nouveau devoir", lien: `/jeux/devoirs-fichier/${idDevoir}` } });
        expect(notifs.map((n) => n.id_user).sort((a, b) => a - b)).toEqual([etudiant.id_user, camarade.id_user].sort((a, b) => a - b));
        expect(notifs.map((n) => n.id_user)).not.toContain(etranger.id_user);
    });

    test("le devoir met son cours dans « Mes cours » de la classe, pas ailleurs (MOB-24, lot D1)", async () => {
        const liste = async (compte) => (await (await loginAs(compte)).get("/api/etudiant/cours")).body;
        const siens = (await liste(etudiant)).filter((c) => c.id_cours === fixture.cours.id_cours);
        expect(siens).toHaveLength(1);
        expect(siens[0]).toMatchObject({ id_groupe: fixture.groupe.id_groupe });
        expect(siens[0].enseignants.map((e) => e.id_user)).toContain(enseignant.id_user);
        expect((await liste(etranger)).map((c) => c.id_cours)).not.toContain(fixture.cours.id_cours);
    });

    test("un exécutable renommé et un fichier trop gros sont refusés", async () => {
        const prof = await loginAs(enseignant);
        const eleve = await loginAs(etudiant);
        const tailleMax = 20 * 1024 * 1024;
        await verifierRefusDepot((contenu, type, nom) => deposer(prof, "/api/devoirs/" + idDevoir + "/enonce", contenu, type, nom), { tailleMax });
        await verifierRefusDepot((contenu, type, nom) => deposer(eleve, "/api/devoirs/" + idDevoir + "/copie", contenu, type, nom), { tailleMax });
        expect(await FichierDevoir.count({ where: { id_devoir: idDevoir } })).toBe(0);
    });

    test("l'énoncé se dépose ; un étudiant hors classe ne le lit pas", async () => {
        const prof = await loginAs(enseignant);
        const depot = await deposer(prof, `/api/devoirs/${idDevoir}/enonce`, PDF);
        expect(depot.status).toBe(200);
        expect(depot.body).toMatchObject({ nom: "dossier-2099.pdf", type_mime: "application/pdf", taille: PDF.length });
        const lien = await prof.get(`/api/devoirs/${idDevoir}/enonce`);
        expect(lien.status).toBe(200);
        expect(lien.body.taille).toBe(PDF.length);
        expect(lien.body.url).toContain("/devoirs/");
        expect((await (await loginAs(etranger)).get(`/api/devoirs/${idDevoir}/enonce`)).status).toBe(404);
        expect((await (await loginAs(autreEnseignant)).get(`/api/devoirs/${idDevoir}/enonce`)).status).toBe(404);
        expect((await (await loginAs(etudiant)).get(`/api/devoirs/${idDevoir}/enonce`)).status).toBe(200);
    });

    test("la copie d'un camarade et un devoir hors classe répondent 404", async () => {
        const eleve = await loginAs(etudiant);
        const depot = await deposer(eleve, `/api/devoirs/${idDevoir}/copie`, PDF, "application/pdf", "copie-amina.pdf");
        expect(depot.body).toMatchObject({ en_retard: false, nom: "copie-amina.pdf" });
        expect((await (await loginAs(camarade)).get(`/api/devoirs/${idDevoir}/copies/${etudiant.id_user}`)).status).toBe(404);
        expect((await (await loginAs(etranger)).get(`/api/devoirs/${idDevoir}/copie`)).status).toBe(404);
        expect((await deposer(await loginAs(etranger), `/api/devoirs/${idDevoir}/copie`, PDF)).status).toBe(404);
        const sienne = await eleve.get(`/api/devoirs/${idDevoir}/copie`);
        expect(sienne.status).toBe(200);
        expect(sienne.body.taille).toBe(PDF.length);
        const pourLeProf = await (await loginAs(enseignant)).get(`/api/devoirs/${idDevoir}/copies/${etudiant.id_user}`);
        expect(pourLeProf.status).toBe(200);
        expect((await (await loginAs(autreEnseignant)).get(`/api/devoirs/${idDevoir}/copies/${etudiant.id_user}`)).status).toBe(404);
    });

    test("un ancien .doc reste un énoncé possible, mais plus une copie : le refus dit quoi envoyer", async () => {
        const prof = await loginAs(enseignant);
        const base = `/api/devoirs/${(await prof.send("post", "/api/devoirs", corps())).body.devoir.id}`;
        const eleve = await loginAs(etudiant);
        const ancien = [creerCatalogueOle("doc"), "application/msword", "ancien.doc"];
        expect((await deposer(prof, `${base}/enonce`, ...ancien)).status).toBe(200);
        expect(await deposer(eleve, `${base}/copie`, ...ancien)).toMatchObject({ status: 400, body: { message: expect.stringContaining(".docx") } });
        expect((await eleve.get(`${base}/copie`)).status).toBe(404);
    });

    test("la portée se juge avant la lecture : un hors classe reçoit 404 même pour un type refusé ou un corps trop gros", async () => {
        const cree = await (await loginAs(enseignant)).send("post", "/api/devoirs", corps());
        const base = `/api/devoirs/${cree.body.devoir.id}`;
        const [hors, autre] = [await loginAs(etranger), await loginAs(autreEnseignant)];
        // Un corps lu ou un type jugé d'abord aurait répondu 400 ou 413, ou attendu les 20 Mo annoncés
        expect((await deposer(hors, `${base}/copie`, PDF, "application/x-msdownload")).status).toBe(404);
        expect(await annoncer(hors, `${base}/copie`)).toBe(404);
        expect(await annoncer(autre, `${base}/enonce`)).toBe(404);
        expect((await deposer(hors, "/api/devoirs/abc/copie", PDF)).status).toBe(404);
        expect(placesRendus.enCours()).toBe(0);
    });

    test("trente dépôts par heure et par compte ; un lien signé n'est jamais gardé par un cache", async () => {
        const cree = await (await loginAs(enseignant)).send("post", "/api/devoirs", corps());
        const base = `/api/devoirs/${cree.body.devoir.id}`;
        const client = await loginAs(etudiant);
        for (let i = 0; i < 30; i += 1) expect((await deposer(client, `${base}/copie`, PDF)).status).toBe(200);
        expect((await client.get(`${base}/copie`)).headers["cache-control"]).toBe("private, no-store");
        expect((await deposer(client, `${base}/copie`, PDF)).status).toBe(429);
        expect((await deposer(await loginAs(camarade), `${base}/copie`, PDF)).status).toBe(200);
        expect(placesRendus.enCours()).toBe(0);
    });

    test("remplacer tant que ce n'est pas noté ; après la note, 409", async () => {
        const eleve = await loginAs(etudiant);
        const copie = await FichierDevoir.findOne({ where: { id_devoir: idDevoir, id_user: etudiant.id_user } });
        const ancienneCle = copie.cle_objet;
        const depot = await deposer(eleve, `/api/devoirs/${idDevoir}/copie`, PDF, "application/pdf", "copie-amina-2.pdf");
        expect(depot.status).toBe(200);
        const apres = await FichierDevoir.findOne({ where: { id_devoir: idDevoir, id_user: etudiant.id_user } });
        expect(apres.cle_objet).not.toBe(ancienneCle);
        expect(faux.appels).toContainEqual(expect.objectContaining({ type: "DeleteObjectCommand", cle: ancienneCle }));
        expect([...faux.objets.keys()]).toContain(`planner/${apres.cle_objet}`);
        expect((await (await loginAs(enseignant)).send("put", `/api/devoirs/${idDevoir}/copies/${etudiant.id_user}/note`, { note: 16, commentaire: "Bien" })).body).toMatchObject({ note: 16, mode_rendu: "fichier" });
        expect((await deposer(eleve, `/api/devoirs/${idDevoir}/copie`, PDF)).status).toBe(409);
        expect(await Notification.count({ where: { titre: "Devoir corrigé", id_user: etudiant.id_user } })).toBe(1);
        expect((await (await loginAs(enseignant)).send("put", `/api/devoirs/${idDevoir}/copies/${etudiant.id_user}/note`, { note: 15 })).status).toBe(200);
        expect(await Notification.count({ where: { titre: "Devoir corrigé", id_user: etudiant.id_user } })).toBe(1);
    });

    test("un dépôt après la date limite est accepté et marqué en retard", async () => {
        await Devoir.update({ date_limite: new Date(Date.now() - 60_000) }, { where: { id_devoir: idDevoir } });
        const depot = await deposer(await loginAs(camarade), `/api/devoirs/${idDevoir}/copie`, PDF, "application/pdf", "copie-yanis.pdf");
        expect(depot.status).toBe(200);
        expect(depot.body.en_retard).toBe(true);
        const rendu = await DevoirRendu.findOne({ where: { id_devoir: idDevoir, id_user: camarade.id_user } });
        expect(rendu.en_retard).toBe(true);
        const donnes = await (await loginAs(enseignant)).get("/api/devoirs/fichiers");
        expect(donnes.body.data.find((d) => d.id === idDevoir)).toMatchObject({ retards: 1 });
        expect(rendu.mode_rendu).toBe("fichier");
    });

    test("noter un étudiant sans fichier (rendu papier)", async () => {
        const sansFichier = await createUser("etudiant", { prenom: "Lina", nom: "Marchand" });
        await Appartenir.create({ id_user_etudiant: sansFichier.id_user, id_groupe: fixture.groupe.id_groupe });
        const note = await (await loginAs(enseignant)).send("put", `/api/devoirs/${idDevoir}/copies/${sansFichier.id_user}/note`, { note: 12, commentaire: "Rendu papier" });
        expect(note.status).toBe(200);
        expect(note.body).toMatchObject({ note: 12, mode_rendu: "papier", commentaire: "Rendu papier" });
        expect(await FichierDevoir.count({ where: { id_devoir: idDevoir, id_user: sansFichier.id_user } })).toBe(0);
        const vue = await (await loginAs(sansFichier)).get(`/api/devoirs/${idDevoir}/fichier`);
        expect(vue.body.rendu).toMatchObject({ note: 12, mode_rendu: "papier" });
        expect(vue.body.copie).toBeNull();
    });

    test("drapeau fichier éteint : 503, le quiz reste sur le sien", async () => {
        const prof = await loginAs(enseignant);
        const eleve = await loginAs(etudiant);
        const fichierAvant = process.env.DEVOIRS_FICHIER_ACTIFS;
        const quizAvant = process.env.DEVOIRS_ACTIFS;
        const remettre = () => {
            if (fichierAvant === undefined) delete process.env.DEVOIRS_FICHIER_ACTIFS;
            else process.env.DEVOIRS_FICHIER_ACTIFS = fichierAvant;
            if (quizAvant === undefined) delete process.env.DEVOIRS_ACTIFS;
            else process.env.DEVOIRS_ACTIFS = quizAvant;
        };
        process.env.DEVOIRS_FICHIER_ACTIFS = "false";
        const avantNouveau = await Notification.count({ where: { titre: "Nouveau devoir" } });
        const avantCorrige = await Notification.count({ where: { titre: "Devoir corrigé" } });
        try {
            const fermees = [
                await prof.send("post", "/api/devoirs", corps()),
                await prof.get(`/api/devoirs/${idDevoir}/fichier`),
                await deposer(prof, `/api/devoirs/${idDevoir}/enonce`, PDF),
                await eleve.get(`/api/devoirs/${idDevoir}/copie`),
                await prof.send("put", `/api/devoirs/${idDevoir}/copies/${etudiant.id_user}/note`, { note: 10 }),
                await prof.get("/api/devoirs/fichiers"),
            ];
            expect(fermees.map((r) => r.status)).toEqual([503, 503, 503, 503, 503, 503]);
            expect(fermees[0].body.code).toBe("DEVOIRS_FICHIER_FERMES");
            expect(fermees[5].body.code).toBe("DEVOIRS_FICHIER_FERMES");
            const quiz = await prof.get("/api/devoirs/quiz-disponibles");
            expect(quiz.body.code).not.toBe("DEVOIRS_FICHIER_FERMES");
            process.env.DEVOIRS_ACTIFS = "false";
            const listeQuiz = await prof.get("/api/devoirs");
            expect(listeQuiz.status).toBe(503);
            expect(listeQuiz.body.code).not.toBe("DEVOIRS_FICHIER_FERMES");
            expect(await Notification.count({ where: { titre: "Nouveau devoir" } })).toBe(avantNouveau);
            expect(await Notification.count({ where: { titre: "Devoir corrigé" } })).toBe(avantCorrige);
        } finally {
            remettre();
        }
        process.env.DEVOIRS_ACTIFS = "false";
        try {
            expect((await eleve.get(`/api/devoirs/${idDevoir}/copie`)).status).toBe(200);
            expect((await eleve.get("/api/devoirs/fichiers")).status).toBe(200);
            expect((await prof.get("/api/devoirs")).status).toBe(503);
        } finally {
            remettre();
        }
    });

    test("la liste montre le devoir du groupe à l'étudiant visé, pas à l'autre groupe, et jamais la copie d'un camarade", async () => {
        const enseignement = await Enseignement.findOne({
            include: [{ model: CoursComposante, as: "composante", where: { id_cours: fixture.cours.id_cours }, required: true }],
        });
        await EnseignementGroupe.create({ id_enseignement: enseignement.id_enseignement, id_groupe: fixture.autreGroupe.id_groupe });
        const prof = await loginAs(enseignant);
        const cree = await prof.send("post", "/api/devoirs", { ...corps(), titre: "Dossier du groupe", id_groupe: fixture.groupe.id_groupe });
        expect(cree.status).toBe(201);
        const idGroupe = cree.body.devoir.id;
        expect((await deposer(await loginAs(camarade), `/api/devoirs/${idGroupe}/copie`, PDF, "application/pdf", "copie-yanis.pdf")).status).toBe(200);
        expect((await prof.send("put", `/api/devoirs/${idGroupe}/copies/${camarade.id_user}/note`, { note: 7, commentaire: "secret-yanis" })).status).toBe(200);

        const eleve = await (await loginAs(etudiant)).get("/api/devoirs/fichiers");
        expect(eleve.status).toBe(200);
        const sien = eleve.body.data.find((d) => d.id === idGroupe);
        expect(sien).toMatchObject({ titre: "Dossier du groupe", id_groupe: fixture.groupe.id_groupe, rendu: false, en_retard: false, note: null });
        expect(sien.rendu_le).toBeNull();
        const rendu = (await (await loginAs(camarade)).get("/api/devoirs/fichiers")).body.data.find((d) => d.id === idGroupe);
        expect(rendu).toMatchObject({ rendu: true, en_retard: false, note: 7 });
        expect(Math.abs(new Date(rendu.rendu_le) - Date.now())).toBeLessThan(60000);
        expect(sien).not.toHaveProperty("copies");
        expect(sien).not.toHaveProperty("rendus");
        const texte = JSON.stringify(eleve.body);
        expect(texte).not.toContain("Yanis");
        expect(texte).not.toContain("Alaoui");
        expect(texte).not.toContain("secret-yanis");
        expect(texte).not.toContain(`"id_user":${camarade.id_user}`);

        const hors = await (await loginAs(etranger)).get("/api/devoirs/fichiers");
        expect(hors.status).toBe(200);
        expect(hors.body.data.map((d) => d.id)).not.toContain(idGroupe);
        const pourLeProf = await prof.get("/api/devoirs/fichiers");
        expect(pourLeProf.body.data.find((d) => d.id === idGroupe)).toMatchObject({ rendus: 1, retards: 0, moyenne: 7 });
        expect((await (await loginAs(autreEnseignant)).get("/api/devoirs/fichiers")).body.data.map((d) => d.id)).not.toContain(idGroupe);
    });
});
