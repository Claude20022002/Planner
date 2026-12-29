// Rôle : vérifier les droits et l'isolation entre établissements des fiches de contact.
import { jest } from "@jest/globals";
import { Sequelize } from "sequelize";
import request from "supertest";
import app from "../../app.js";
import connexionA from "../../config/db.js";
import { dansEtablissement, etablissementParDefaut } from "../../contexte/etablissement.js";
import { enregistrerEtablissement, oublierEtablissements } from "../../middleware/etablissementMiddleware.js";
import { migrateurPour } from "../../migrations/migrator.js";
import { AnneeUniversitaire, Appartenir, Campus, Enseignant, EnvoiEdt } from "../../models/index.js";
import { lignesDuMois } from "../../services/calendrier/envoiEdt.js";
import { configurerS3DeTest, installerFauxS3 } from "../helpers/fauxS3.js";
import { creerEtablissement } from "./helpers/fabriqueEtablissement.js";
import { closeDatabase, createPlanningFixture, createUser, PASSWORD, resetDatabase } from "./helpers/testApp.js";

jest.setTimeout(180000);
const baseB = "planner_fiche_b_test";
const hoteA = "a.example.test";
const hoteB = "b.example.test";
const maFiche = "/api/moi/fiche-enseignant";
const monCv = `${maFiche}/cv`;
let connexionB, serveur, a, b;

const creerClasse = (ecole, nom) => dansEtablissement(ecole, async () => {
    await Campus.findOrCreate({ where: { code: "N" }, defaults: { nom: "Campus Nord" } });
    const admin = await createUser("admin", { email: "admin@example.test" });
    const prof = await createUser("enseignant", { nom, email: "prof@example.test", telephone: "0600000000" });
    const eleve = await createUser("etudiant", { email: "eleve@example.test" });
    const autre = await createUser("etudiant", { email: "autre@example.test" });
    const secondProf = await createUser("enseignant", { email: "second@example.test" });
    const classe = await createPlanningFixture({ admin, enseignant: prof, etudiant: eleve });
    const annee = await AnneeUniversitaire.create({
        libelle: "Année de test", date_debut: "2020-01-01", date_fin: "2099-12-31", active: true,
    });
    await classe.groupe.update({ id_annee: annee.id_annee });
    await classe.autreGroupe.update({ id_annee: annee.id_annee });
    await Appartenir.create({ id_user_etudiant: autre.id_user, id_groupe: classe.autreGroupe.id_groupe });
    await Enseignant.update({ bureau: "Réservé à l'administration" }, { where: { id_user: prof.id_user } });
    const mois = classe.affectation.date_seance.slice(0, 7);
    const seances = await lignesDuMois(classe.groupe, mois);
    await EnvoiEdt.create({ id_groupe: classe.groupe.id_groupe, mois, seances, envoye_le: new Date(), nb_destinataires: 1 });
    return { prof, eleve, autre, secondProf, url: `/api/etudiant/cours/${classe.cours.id_cours}/enseignants` };
});

const connecter = async (hote, user) => {
    const agent = request.agent(serveur);
    const reponse = await agent.post("/api/auth/login").set("Host", hote).send({ email: user.email, password: PASSWORD });
    expect(reponse.status).toBe(200);
    const cookie = reponse.headers["set-cookie"].find((c) => c.startsWith("csrf_token="));
    const csrf = decodeURIComponent(cookie.split(";", 1)[0].slice("csrf_token=".length));
    return {
        get: (url) => agent.get(url).set("Host", hote),
        put: (champs) => agent.put(maFiche).set("Host", hote).set("X-CSRF-Token", csrf).send(champs),
        deposerCv: (pdf) => agent.put(monCv).set("Host", hote).set("X-CSRF-Token", csrf).type("application/pdf").send(pdf),
        retirerCv: () => agent.delete(monCv).set("Host", hote).set("X-CSRF-Token", csrf),
    };
};

beforeAll(async () => {
    await resetDatabase({ neuve: true });
    await connexionA.query(`CREATE DATABASE \`${baseB}\``);
    const { username, password } = connexionA.config;
    connexionB = new Sequelize(baseB, username, password, { ...connexionA.options, logging: false });
    await migrateurPour(connexionB).up();
    const ecoleA = etablissementParDefaut();
    const ecoleB = creerEtablissement("fiche-b", connexionB);
    enregistrerEtablissement(hoteA, ecoleA);
    enregistrerEtablissement(hoteB, ecoleB);
    a = await creerClasse(ecoleA, "Alpha");
    b = await creerClasse(ecoleB, "Bêta");
    serveur = app.listen(0);
});

afterAll(async () => {
    oublierEtablissements();
    if (serveur) await new Promise((fin) => serveur.close(fin));
    if (connexionB) {
        await connexionB.close();
        await connexionA.query(`DROP DATABASE \`${baseB}\``);
    }
    await closeDatabase();
});

test("le compte connecté écrit et efface ses champs, même si le corps cite un autre compte", async () => {
    const client = await connecter(hoteA, a.prof);
    const second = await connecter(hoteA, a.secondProf);
    const reponse = await client.put({ id_user: a.secondProf.id_user, bureau: "B12", email_contact: "contact@exemple.org", photo_visible: true });
    expect(reponse.status).toBe(200);
    expect(reponse.body).toMatchObject({ bureau: "B12", email_contact: "contact@exemple.org", photo_visible: true });
    expect((await second.get(maFiche)).body).toMatchObject({ bureau: null, email_contact: null, photo_visible: false });
    expect((await client.put({ bureau: "" })).body).toMatchObject({ bureau: null, email_contact: "contact@exemple.org" });
});

test.each([
    { lien_site: "http://exemple.org" },
    { lien_linkedin: "https://linkedin.com.exemple.org/in/camille" },
    { presentation: "<strong>Bonjour</strong>" },
    { email_contact: "invalide" },
    { horaires_reception: "a".repeat(201) },
    { titre: "Docteur" },
    { titre: ["Dr"] },
    { titre: 1 },
])("un champ invalide reçoit un 400 sans modifier la fiche (%j)", async (champs) => {
    const client = await connecter(hoteA, a.prof);
    const avant = (await client.get(maFiche)).body;
    expect((await client.put(champs)).status).toBe(400);
    expect((await client.get(maFiche)).body).toEqual(avant);
});

test("deux écoles avec les mêmes identifiants voient seulement leur fiche, et l'autre groupe reçoit un 403", async () => {
    expect(a.prof.id_user).toBe(b.prof.id_user);
    expect(a.eleve.id_user).toBe(b.eleve.id_user);
    expect(a.url).toBe(b.url);
    const [profA, profB, eleveA, eleveB, autreA] = await Promise.all([
        connecter(hoteA, a.prof), connecter(hoteB, b.prof), connecter(hoteA, a.eleve), connecter(hoteB, b.eleve), connecter(hoteA, a.autre),
    ]);
    expect((await eleveA.put({ bureau: "B12" })).status).toBe(403);
    expect((await profA.put({ presentation: "Fiche Alpha", email_contact: "alpha@exemple.org", bureau: null })).status).toBe(200);
    expect((await profB.put({ presentation: "Fiche Bêta", email_contact: "beta@exemple.org" })).status).toBe(200);
    const [luA, luB, refus] = await Promise.all([eleveA.get(a.url), eleveB.get(b.url), autreA.get(a.url)]);
    expect(luA.status).toBe(200);
    expect(luB.status).toBe(200);
    expect(luA.headers["cache-control"]).toBe("no-store");
    expect(luA.body).toEqual([{ id_user: a.prof.id_user, nom: "Alpha", prenom: a.prof.prenom, presentation: "Fiche Alpha", email_contact: "alpha@exemple.org" }]);
    expect(luB.body).toEqual([{ id_user: b.prof.id_user, nom: "Bêta", prenom: b.prof.prenom, presentation: "Fiche Bêta", email_contact: "beta@exemple.org" }]);
    expect(refus.status).toBe(403);
});

test("le titre choisi se lit devant le nom ; un champ absent le garde, une valeur vide le retire", async () => {
    const [profA, eleveA, eleveB] = await Promise.all([connecter(hoteA, a.prof), connecter(hoteA, a.eleve), connecter(hoteB, b.eleve)]);
    const lu = async (client, url) => (await client.get(url)).body[0];
    await dansEtablissement(etablissementParDefaut(), () => Enseignant.update({ grade: "Professeur" }, { where: { id_user: a.prof.id_user } }));
    expect(await lu(eleveA, a.url)).not.toHaveProperty("titre");
    for (const titre of ["M.", "Mme", "Dr", "Pr", "PhD"]) {
        const reponse = await profA.put({ titre });
        expect(reponse.status).toBe(200);
        expect(reponse.body.titre).toBe(titre);
    }
    expect((await profA.put({ bureau: "B12" })).body.titre).toBe("PhD");
    expect(await lu(eleveA, a.url)).toMatchObject({ nom: "Alpha", titre: "PhD" });
    expect((await eleveA.get("/api/etudiant/cours")).body[0].enseignants).toEqual([{ id_user: a.prof.id_user, nom: "Alpha", prenom: a.prof.prenom, titre: "PhD" }]);
    expect(await lu(eleveB, b.url)).not.toHaveProperty("titre");
    expect((await profA.put({ titre: "Professeur" })).status).toBe(400);
    expect((await profA.get(maFiche)).body.titre).toBe("PhD");
    expect((await eleveA.put({ titre: "Dr" })).status).toBe(403);
    expect((await profA.put({ titre: "" })).body.titre).toBeNull();
    expect(await lu(eleveA, a.url)).not.toHaveProperty("titre");
});

const parserPdf = (res, fin) => {
    const blocs = [];
    res.on("data", (bloc) => blocs.push(bloc));
    res.on("end", () => fin(null, Buffer.concat(blocs)));
    res.on("error", fin);
};

test("un CV est remplacé et retiré, et seul l'étudiant du cours dans la bonne école peut lire le PDF", async () => {
    const restaurer = configurerS3DeTest();
    const stockage = installerFauxS3();
    try {
        const [prof, second, eleve, autre, eleveB] = await Promise.all([
            connecter(hoteA, a.prof), connecter(hoteA, a.secondProf), connecter(hoteA, a.eleve),
            connecter(hoteA, a.autre), connecter(hoteB, b.eleve),
        ]);
        const urlCv = `${a.url}/${a.prof.id_user}/cv`;
        const urlSecond = `${a.url}/${a.secondProf.id_user}/cv`;
        const pdf = Buffer.from("%PDF-1.7\n% premier CV\n%%EOF");
        const remplacement = Buffer.from("%PDF-1.7\n% nouveau CV\n%%EOF");
        expect((await request(serveur).get(urlCv).set("Host", hoteA)).status).toBe(401);
        expect((await eleve.get(urlCv)).status).toBe(404);
        expect((await eleve.deposerCv(pdf)).status).toBe(403);
        expect((await prof.deposerCv(Buffer.from("Texte sans PDF"))).status).toBe(400);
        expect((await prof.deposerCv(Buffer.alloc(5 * 1024 * 1024 + 1))).status).toBe(413);
        expect(stockage.appels).toHaveLength(0);

        expect((await prof.deposerCv(pdf)).status).toBe(200);
        const [cle] = stockage.objets.keys();
        const depose = await prof.deposerCv(remplacement);
        expect(depose.status).toBe(200);
        expect(depose.body).toEqual({ cv: { depose_le: expect.any(String) } });
        expect([...stockage.objets.keys()]).toEqual([cle]);
        expect((await prof.get(maFiche)).body).toMatchObject(depose.body);
        expect((await prof.get(maFiche)).body).not.toHaveProperty("cv_cle");
        expect((await eleve.get(a.url)).body).toEqual([expect.objectContaining({ cv: true })]);
        expect((await eleveB.get(b.url)).body[0]).not.toHaveProperty("cv");

        expect((await second.deposerCv(pdf)).status).toBe(200);
        const lecturesAvant = stockage.appels.length;
        for (const [client, url] of [[autre, urlCv], [eleve, urlSecond], [prof, urlCv], [eleveB, urlCv]]) {
            expect((await client.get(url)).status).toBe(404);
        }
        expect(stockage.appels).toHaveLength(lecturesAvant);
        const telecharge = await eleve.get(urlCv).buffer(true).parse(parserPdf);
        expect(telecharge.status).toBe(200);
        expect(telecharge.headers).toMatchObject({
            "content-type": "application/pdf", "cache-control": "no-store", "content-disposition": 'attachment; filename="cv.pdf"',
        });
        expect(telecharge.body).toEqual(remplacement);

        expect((await prof.retirerCv()).status).toBe(204);
        expect((await prof.retirerCv()).status).toBe(204);
        expect(stockage.objets.has(cle)).toBe(false);
        expect((await prof.get(maFiche)).body.cv).toBeNull();
        expect((await eleve.get(a.url)).body[0]).not.toHaveProperty("cv");
        expect((await eleve.get(urlCv)).status).toBe(404);
    } finally {
        stockage.retirer();
        restaurer();
    }
});
