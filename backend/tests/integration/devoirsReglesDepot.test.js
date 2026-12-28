// Rôle : règles de dépôt d'un devoir (COU-17), sur la vraie base : création, copie refusée d'après son contenu, délai rendu avec le refus, assouplissement, préremplissage, droits, interrupteur et migration 0138.
import { resetDatabase, closeDatabase, createUser, createPlanningFixture, loginAs } from "./helpers/testApp.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { AnneeUniversitaire, Appartenir, CoursComposante, Devoir, DevoirRendu, Enseignement, EnseignementEnseignant, FichierDevoir, Periode } from "../../models/index.js";
import { configurerS3DeTest, installerFauxS3 } from "../helpers/fauxS3.js";
import { creerCatalogueOle, imagePng } from "../helpers/fichiers.js";
import sequelize from "../../config/db.js";
import { down, up } from "../../migrations/0138-regles-depot-devoirs.js";

const MO = 1024 * 1024;
const HEURE = 3600 * 1000;
const PDF = Buffer.from("%PDF-1.7\n%dossier-2099\n");
const pdfDe = (taille) => Buffer.concat([PDF, Buffer.alloc(taille - PDF.length)]);
const FICHIERS = {
    pdf: ["application/pdf", PDF],
    word: ["application/msword", creerCatalogueOle("doc")],
    powerpoint: ["application/vnd.ms-powerpoint", creerCatalogueOle("ppt")],
    image: ["image/png", imagePng],
};
const AUCUNE = { types_acceptes: null, poids_max_mo: null, points_a_verifier: null };
const DRAPEAUX = ["DEVOIRS_FICHIER_ACTIFS", "REGLES_DEPOT_ACTIVES"];
const ANCIENS = DRAPEAUX.map((nom) => process.env[nom]);
const queryInterface = sequelize.getQueryInterface();
// À la seconde, comme la base la garde
const dans = (heures) => new Date(Math.floor((Date.now() + heures * HEURE) / 1000) * 1000).toISOString();

let enseignant;
let autreEnseignant;
let amina;
let yanis;
let etranger;
let fixture;
let faux;
let retirerConfiguration;

const deposer = async (compte, id, famille = "pdf", { contenu = FICHIERS[famille][1], quoi = "copie" } = {}) => {
    const client = await loginAs(compte);
    return client.agent.put(`/api/devoirs/${id}/${quoi}?nom=${famille}`).set("X-CSRF-Token", client.csrf).set("Content-Type", FICHIERS[famille][0]).send(contenu);
};
const creer = async (plus = {}) =>
    (await loginAs(enseignant)).send("post", "/api/devoirs", { type: "fichier", titre: "Dossier 2099", id_cours: fixture.cours.id_cours, id_groupe: fixture.groupe.id_groupe, date_limite: dans(24), ...plus });
const nouveau = async (plus) => (await creer(plus)).body.devoir.id;
const vieillir = (id, heures, plus = {}) => Devoir.update({ date_limite: new Date(Date.now() - heures * HEURE), ...plus }, { where: { id_devoir: id } });
const assouplir = async (compte, id, corps) => (await loginAs(compte)).send("put", `/api/devoirs/${id}/regles-depot`, corps);
const dernieres = async (compte, groupe = fixture.groupe.id_groupe) =>
    (await loginAs(compte)).get(`/api/devoirs/regles-depot?id_cours=${fixture.cours.id_cours}${groupe ? `&id_groupe=${groupe}` : ""}`);
const fiche = async (compte, id) => (await (await loginAs(compte)).get(`/api/devoirs/${id}/fichier`)).body;

beforeAll(async () => {
    retirerConfiguration = configurerS3DeTest();
    await resetDatabase({ reconstruire: true });
    const admin = await createUser("admin");
    enseignant = await createUser("enseignant");
    autreEnseignant = await createUser("enseignant");
    amina = await createUser("etudiant", { prenom: "Amina", nom: "Benali" });
    yanis = await createUser("etudiant", { prenom: "Yanis", nom: "Alaoui" });
    etranger = await createUser("etudiant");
    fixture = await createPlanningFixture({ admin, enseignant, etudiant: amina });
    await Appartenir.bulkCreate([
        { id_user_etudiant: yanis.id_user, id_groupe: fixture.groupe.id_groupe },
        { id_user_etudiant: etranger.id_user, id_groupe: fixture.autreGroupe.id_groupe },
    ]);
    const annee = await AnneeUniversitaire.create({ libelle: "2026-2027", date_debut: "2026-09-01", date_fin: "2027-07-31", active: true });
    const periode = await Periode.create({ id_annee: annee.id_annee, code: "S1", date_debut: "2026-09-14", date_fin: "2027-01-22", nb_semaines: 15 });
    const composante = await CoursComposante.create({ id_cours: fixture.cours.id_cours, type: "TD", volume_heures: 21, niveau_groupe: "promotion" });
    const enseignement = await Enseignement.create({ id_composante: composante.id_composante, id_periode: periode.id_periode, heures_prevues: 21 });
    await enseignement.setGroupes([fixture.groupe.id_groupe, fixture.autreGroupe.id_groupe]);
    await EnseignementEnseignant.create({ id_enseignement: enseignement.id_enseignement, id_user: enseignant.id_user, role: "principal", statut_service: "accepte" });
});

afterAll(async () => {
    DRAPEAUX.forEach((nom, i) => {
        if (ANCIENS[i] === undefined) delete process.env[nom];
        else process.env[nom] = ANCIENS[i];
    });
    faux?.retirer();
    retirerConfiguration?.();
    await closeDatabase();
});

beforeEach(() => {
    for (const nom of DRAPEAUX) process.env[nom] = "true";
    resetRateLimiters();
    faux = installerFauxS3();
});

describe("création", () => {
    test("sans règle : rien ne change, les quatre familles et 20 Mo sont pris", async () => {
        const cree = await creer();
        expect(cree.status).toBe(201);
        expect(cree.body.devoir).toMatchObject(AUCUNE);
        for (const famille of Object.keys(FICHIERS)) expect((await deposer(amina, cree.body.devoir.id, famille)).status).toBe(200);
        expect((await deposer(amina, cree.body.devoir.id, "pdf", { contenu: pdfDe(20 * MO) })).status).toBe(200);
    });

    test("l'étudiant lit les règles dans la fiche et dans la liste ; une valeur inconnue est refusée", async () => {
        const regles = { types_acceptes: ["pdf", "word"], poids_max_mo: 5, points_a_verifier: ["J'ai mis mon nom"] };
        const id = await nouveau(regles);
        expect((await fiche(amina, id)).devoir).toMatchObject(regles);
        const liste = (await (await loginAs(amina)).get("/api/devoirs/fichiers")).body.data;
        expect(liste.find((d) => d.id === id)).toMatchObject(regles);
        for (const faute of [{ types_acceptes: ["zip"] }, { types_acceptes: [] }, { poids_max_mo: 7 }, { points_a_verifier: Array(6).fill("x") }]) expect((await creer(faute)).status).toBe(400);
    });
});

describe("dépôt", () => {
    test.each(Object.keys(FICHIERS))("un devoir qui n'accepte que « %s » refuse les autres familles", async (seule) => {
        const id = await nouveau({ types_acceptes: [seule] });
        for (const famille of Object.keys(FICHIERS)) {
            const reponse = await deposer(amina, id, famille);
            expect([famille, reponse.status, reponse.body.code]).toEqual(famille === seule ? [famille, 200, undefined] : [famille, 400, "TYPE_REFUSE"]);
        }
    });

    test("une image renommée et annoncée en PDF est refusée ; l'énoncé garde les limites de Planner", async () => {
        const id = await nouveau({ types_acceptes: ["pdf"], poids_max_mo: 5 });
        expect((await deposer(amina, id, "pdf", { contenu: imagePng })).status).toBe(400);
        expect(await FichierDevoir.count({ where: { id_devoir: id } })).toBe(0);
        expect((await deposer(enseignant, id, "image", { quoi: "enonce" })).status).toBe(200);
        expect((await deposer(enseignant, id, "pdf", { quoi: "enonce", contenu: pdfDe(6 * MO) })).status).toBe(200);
    });

    test("le poids : juste à la limite, puis un octet de trop ; au-delà de 20 Mo, la limite de Planner", async () => {
        const id = await nouveau({ poids_max_mo: 5 });
        expect((await deposer(amina, id, "pdf", { contenu: pdfDe(5 * MO) })).status).toBe(200);
        const refus = await deposer(yanis, id, "pdf", { contenu: pdfDe(5 * MO + 1) });
        expect([refus.status, refus.body.code]).toEqual([413, "POIDS_REFUSE"]);
        const planner = await deposer(yanis, id, "pdf", { contenu: pdfDe(20 * MO + 1) });
        expect(planner.status).toBe(413);
        expect(planner.body.code).not.toBe("POIDS_REFUSE");
    });

    test("un remplacement refusé garde la copie précédente, son objet et son heure", async () => {
        const id = await nouveau({ types_acceptes: ["pdf"] });
        await deposer(amina, id);
        const ou = { where: { id_devoir: id, id_user: amina.id_user } };
        const [copie, rendu] = [await FichierDevoir.findOne(ou), await DevoirRendu.findOne(ou)];
        const appels = faux.appels.length;
        expect((await deposer(amina, id, "image")).body.code).toBe("TYPE_REFUSE");
        expect(faux.appels).toHaveLength(appels);
        expect((await FichierDevoir.findOne(ou)).cle_objet).toBe(copie.cle_objet);
        expect((await DevoirRendu.findOne(ou)).rendu_le).toEqual(rendu.rendu_le);
        expect((await fiche(amina, id)).copie).toMatchObject({ type_mime: "application/pdf" });
    });

    test("la note sans fichier reste possible (EP-18)", async () => {
        const id = await nouveau({ types_acceptes: ["pdf"], poids_max_mo: 5 });
        const note = await (await loginAs(enseignant)).send("put", `/api/devoirs/${id}/copies/${yanis.id_user}/note`, { note: 13 });
        expect(note.body).toMatchObject({ note: 13, mode_rendu: "papier" });
    });
});

describe("temps qui reste, rendu avec le refus", () => {
    test("avant la date limite, après elle, puis avec un délai accordé à cet étudiant", async () => {
        const limite = dans(24);
        const fermeture = dans(48);
        const id = await nouveau({ types_acceptes: ["pdf"], date_limite: limite, regle_retard: "delai", date_fermeture: fermeture });
        const avant = (await deposer(amina, id, "image")).body;
        expect(avant).toMatchObject({ code: "TYPE_REFUSE", message: "Ce devoir accepte PDF", date_limite: limite, date_fermeture: fermeture });
        expect(Math.abs(new Date(avant.heure_serveur) - Date.now())).toBeLessThan(60_000);

        await vieillir(id, 1);
        const apres = (await deposer(amina, id, "image")).body;
        expect(new Date(apres.date_limite) < new Date(apres.heure_serveur)).toBe(true);
        expect(apres.date_fermeture).toBe(fermeture);

        const accorde = dans(72);
        await (await loginAs(enseignant)).send("put", `/api/devoirs/${id}/delais/${amina.id_user}`, { jusqu_au: accorde });
        expect((await deposer(amina, id, "image")).body).toMatchObject({ date_limite: accorde, date_fermeture: accorde });
        const pourYanis = await deposer(yanis, id, "image");
        expect(pourYanis.body.date_fermeture).toBe(fermeture);
        expect(JSON.stringify(pourYanis.body)).not.toContain(accorde);
    });

    test("dépôt fermé : la fermeture passe avant la règle ; dépôt jamais fermé : pas de fermeture", async () => {
        const id = await nouveau({ types_acceptes: ["pdf"], regle_retard: "fermer" });
        await vieillir(id, 1);
        expect((await deposer(amina, id, "image")).body.code).toBe("DEPOT_FERME");
        const ouvert = await nouveau({ types_acceptes: ["pdf"] });
        expect((await deposer(amina, ouvert, "image")).body.date_fermeture).toBeNull();
    });
});

describe("assouplir après la publication", () => {
    const REGLES = { types_acceptes: ["pdf"], poids_max_mo: 5, points_a_verifier: ["Mon nom est ecrit"] };

    test("un type de plus, plus de poids, un mot corrigé : pris aussitôt ; un champ absent garde sa valeur", async () => {
        const id = await nouveau(REGLES);
        expect((await deposer(amina, id, "image")).status).toBe(400);
        const reponse = await assouplir(enseignant, id, { types_acceptes: ["pdf", "image"], points_a_verifier: ["Mon nom est écrit"] });
        expect(reponse.status).toBe(200);
        expect(reponse.body.devoir).toMatchObject({ types_acceptes: ["pdf", "image"], poids_max_mo: 5, points_a_verifier: ["Mon nom est écrit"] });
        expect((await deposer(amina, id, "image")).status).toBe(200);
        expect((await assouplir(enseignant, id, AUCUNE)).body.devoir).toMatchObject(AUCUNE);
    });

    test("rien ne se resserre, et la règle en base ne bouge pas", async () => {
        const id = await nouveau(REGLES);
        for (const corps of [{ types_acceptes: ["word"] }, { points_a_verifier: ["Mon nom", "Pages numérotées"] }]) {
            const refus = await assouplir(enseignant, id, corps);
            expect([refus.status, refus.body.code]).toEqual([400, "REGLES_RESSERREES"]);
        }
        expect((await fiche(enseignant, id)).devoir).toMatchObject(REGLES);
        const libre = await nouveau();
        expect((await assouplir(enseignant, libre, { poids_max_mo: 5 })).body.code).toBe("REGLES_RESSERREES");
        expect((await assouplir(enseignant, libre, { poids_max_mo: 7 })).status).toBe(400);
    });

    test("droits : ni un étudiant, ni un autre enseignant ; un étudiant hors de la classe reçoit 404 au dépôt", async () => {
        const id = await nouveau(REGLES);
        expect((await assouplir(amina, id, AUCUNE)).status).toBe(403);
        expect((await assouplir(autreEnseignant, id, AUCUNE)).status).toBe(403);
        expect((await assouplir(enseignant, 999999, AUCUNE)).status).toBe(404);
        // Hors de la classe, la réponse ne dit rien de la règle
        const horsClasse = await deposer(etranger, id, "image");
        expect([horsClasse.status, horsClasse.body.code]).toEqual([404, "INTROUVABLE"]);
        expect((await fiche(enseignant, id)).devoir).toMatchObject(REGLES);
    });
});

describe("préremplissage", () => {
    test("les règles du dernier devoir de la même classe, jamais celles d'une autre ni d'un autre enseignant", async () => {
        await nouveau({ types_acceptes: ["pdf"] });
        await nouveau({ types_acceptes: ["word"], poids_max_mo: 10 });
        expect((await dernieres(enseignant)).body.regles).toEqual({ types_acceptes: ["word"], poids_max_mo: 10, points_a_verifier: null });
        expect((await dernieres(enseignant, fixture.autreGroupe.id_groupe)).body.regles).toEqual(AUCUNE);
        expect((await dernieres(enseignant, null)).body.regles).toEqual(AUCUNE);
        expect((await dernieres(autreEnseignant)).body.regles).toEqual(AUCUNE);
        expect((await dernieres(amina)).status).toBe(403);
        expect((await (await loginAs(enseignant)).get("/api/devoirs/regles-depot?id_cours=abc")).status).toBe(400);
    });
});

test("interrupteur éteint : ni création ni changement d'une règle, un devoir sans règle passe, une règle posée s'applique", async () => {
    const regles = { types_acceptes: ["pdf"] };
    const id = await nouveau(regles);
    process.env.REGLES_DEPOT_ACTIVES = "false";
    const fermees = [await creer(regles), await assouplir(enseignant, id, AUCUNE), await dernieres(enseignant)];
    expect(fermees.map((r) => [r.status, r.body.code])).toEqual(Array(3).fill([503, "REGLES_DEPOT_FERMEES"]));
    expect((await creer()).status).toBe(201);
    expect((await fiche(amina, id)).devoir).toMatchObject(regles);
    expect((await deposer(amina, id, "image")).body.code).toBe("TYPE_REFUSE");
});

test("0138 : rejouable ; le retour arrière est refusé tant qu'une règle est posée, puis possible sans toucher aux devoirs", async () => {
    await up({ queryInterface });
    await Devoir.update(AUCUNE, { where: {} });
    for (const regle of [{ types_acceptes: ["pdf"] }, { poids_max_mo: 5 }, { points_a_verifier: ["Mon nom"] }]) {
        const [premier] = await Devoir.findAll({ limit: 1 });
        await premier.update({ ...AUCUNE, ...regle });
        await expect(down({ queryInterface })).rejects.toThrow("0138");
    }
    await Devoir.update(AUCUNE, { where: {} });
    const avant = await Devoir.count();
    await down({ queryInterface });
    const colonnes = await queryInterface.describeTable("Devoirs");
    expect(Object.keys(AUCUNE).filter((nom) => colonnes[nom])).toEqual([]);
    await down({ queryInterface });
    await up({ queryInterface });
    expect(await Devoir.count({ where: AUCUNE })).toBe(avant);
});
