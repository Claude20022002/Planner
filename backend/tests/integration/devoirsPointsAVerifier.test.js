// Rôle : points à vérifier d'un devoir (COU-17), sur la vraie base : création, dépôt inchangé, correction après la publication, préremplissage, droits, interrupteur et migration 0138.
import { resetDatabase, closeDatabase, createUser, createPlanningFixture, loginAs } from "./helpers/testApp.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { AnneeUniversitaire, Appartenir, CoursComposante, Devoir, Enseignement, EnseignementEnseignant, Periode } from "../../models/index.js";
import { configurerS3DeTest, installerFauxS3 } from "../helpers/fauxS3.js";
import { imagePng } from "../helpers/fichiers.js";
import { creerDocx, creerPptx } from "../helpers/supports.js";
import sequelize from "../../config/db.js";
import { down, up } from "../../migrations/0138-points-a-verifier-devoirs.js";

const MO = 1024 * 1024;
const HEURE = 3600 * 1000;
const PDF = Buffer.from("%PDF-1.7\n%dossier-2099\n");
const pdfDe = (taille) => Buffer.concat([PDF, Buffer.alloc(taille - PDF.length)]);
const FICHIERS = {
    pdf: ["application/pdf", PDF],
    word: ["application/vnd.openxmlformats-officedocument.wordprocessingml.document", await creerDocx(["Dossier 2099"])],
    powerpoint: ["application/vnd.openxmlformats-officedocument.presentationml.presentation", await creerPptx([["Dossier 2099"]])],
    image: ["image/png", imagePng],
};
const POINTS = ["Mon nom est ecrit", "Pages numérotées"];
const DRAPEAUX = ["DEVOIRS_FICHIER_ACTIFS", "POINTS_A_VERIFIER_ACTIFS"];
const ANCIENS = DRAPEAUX.map((nom) => process.env[nom]);
const queryInterface = sequelize.getQueryInterface();
// À la seconde, comme la base la garde
const dans = (heures) => new Date(Math.floor((Date.now() + heures * HEURE) / 1000) * 1000).toISOString();

let enseignant;
let autreEnseignant;
let amina;
let etranger;
let fixture;
let faux;
let retirerConfiguration;

const deposer = async (compte, id, famille = "pdf", contenu = FICHIERS[famille][1]) => {
    const client = await loginAs(compte);
    return client.agent.put(`/api/devoirs/${id}/copie?nom=${famille}`).set("X-CSRF-Token", client.csrf).set("Content-Type", FICHIERS[famille][0]).send(contenu);
};
const creer = async (plus = {}) =>
    (await loginAs(enseignant)).send("post", "/api/devoirs", { type: "fichier", titre: "Dossier 2099", id_cours: fixture.cours.id_cours, id_groupe: fixture.groupe.id_groupe, date_limite: dans(24), ...plus });
const nouveau = async (plus) => (await creer(plus)).body.devoir.id;
const modifier = async (compte, id, points) => (await loginAs(compte)).send("put", `/api/devoirs/${id}/points-a-verifier`, { points_a_verifier: points });
const derniers = async (compte, groupe = fixture.groupe.id_groupe) =>
    (await loginAs(compte)).get(`/api/devoirs/points-a-verifier?id_cours=${fixture.cours.id_cours}${groupe ? `&id_groupe=${groupe}` : ""}`);
const fiche = async (compte, id) => (await (await loginAs(compte)).get(`/api/devoirs/${id}/fichier`)).body;

beforeAll(async () => {
    retirerConfiguration = configurerS3DeTest();
    await resetDatabase({ reconstruire: true });
    const admin = await createUser("admin");
    enseignant = await createUser("enseignant");
    autreEnseignant = await createUser("enseignant");
    amina = await createUser("etudiant", { prenom: "Amina", nom: "Benali" });
    etranger = await createUser("etudiant");
    fixture = await createPlanningFixture({ admin, enseignant, etudiant: amina });
    await Appartenir.create({ id_user_etudiant: etranger.id_user, id_groupe: fixture.autreGroupe.id_groupe });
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
    test("sans point : rien ne change ; avec des points, l'étudiant les lit dans la fiche et dans la liste", async () => {
        const sans = await creer();
        expect(sans.status).toBe(201);
        expect(sans.body.devoir.points_a_verifier).toBeNull();
        const id = await nouveau({ points_a_verifier: ["  Mon nom est ecrit ", "", "Pages numérotées"] });
        expect((await fiche(amina, id)).devoir.points_a_verifier).toEqual(POINTS);
        const liste = (await (await loginAs(amina)).get("/api/devoirs/fichiers")).body.data;
        expect(liste.find((d) => d.id === id).points_a_verifier).toEqual(POINTS);
        for (const faute of [Array(6).fill("x"), ["a".repeat(121)], [{ texte: "x" }], "Mon nom", ["Mon\nnom"]]) expect((await creer({ points_a_verifier: faute })).status).toBe(400);
    });

    test("le type et le poids ne se choisissent pas : envoyés, ils sont ignorés", async () => {
        const cree = await creer({ types_acceptes: ["pdf"], poids_max_mo: 5 });
        expect(cree.status).toBe(201);
        expect(cree.body.devoir).not.toHaveProperty("types_acceptes");
        expect(cree.body.devoir).not.toHaveProperty("poids_max_mo");
        expect((await deposer(amina, cree.body.devoir.id, "image")).status).toBe(200);
    });
});

test("un devoir avec des points prend les mêmes fichiers qu'un autre : quatre familles, 20 Mo, pas un octet de plus", async () => {
    const id = await nouveau({ points_a_verifier: POINTS });
    for (const famille of Object.keys(FICHIERS)) expect((await deposer(amina, id, famille)).status).toBe(200);
    expect((await deposer(amina, id, "pdf", pdfDe(20 * MO))).status).toBe(200);
    expect((await deposer(amina, id, "pdf", pdfDe(20 * MO + 1))).status).toBe(413);
    expect((await deposer(amina, id, "pdf", imagePng)).status).toBe(400);
});

describe("après la publication", () => {
    test("corriger un mot, retirer un point, puis tous", async () => {
        const id = await nouveau({ points_a_verifier: POINTS });
        const corrige = await modifier(enseignant, id, ["Mon nom est écrit", "Pages numérotées"]);
        expect(corrige.status).toBe(200);
        expect(corrige.body.devoir.points_a_verifier).toEqual(["Mon nom est écrit", "Pages numérotées"]);
        expect((await modifier(enseignant, id, ["Mon nom est écrit"])).status).toBe(200);
        expect((await fiche(amina, id)).devoir.points_a_verifier).toEqual(["Mon nom est écrit"]);
        expect((await modifier(enseignant, id, null)).body.devoir.points_a_verifier).toBeNull();
    });

    test("en ajouter un est refusé, un champ oublié n'efface rien", async () => {
        const id = await nouveau({ points_a_verifier: POINTS });
        const refus = await modifier(enseignant, id, [...POINTS, "Un point de plus"]);
        expect([refus.status, refus.body.code]).toEqual([400, "POINT_AJOUTE"]);
        const prof = await loginAs(enseignant);
        for (const corps of [{}, [POINTS], { points_a_verifier: null, titre: "Autre" }, { points_a_verifier: "Mon nom" }, { points_a_verifier: Array(6).fill("x") }, { points_a_verifier: ["a".repeat(121)] }, { points_a_verifier: ["a\u0000"] }]) {
            expect((await prof.send("put", `/api/devoirs/${id}/points-a-verifier`, corps)).status).toBe(400);
        }
        expect((await prof.send("put", "/api/devoirs/1e0/points-a-verifier", { points_a_verifier: null })).status).toBe(404);
        expect((await fiche(enseignant, id)).devoir.points_a_verifier).toEqual(POINTS);
        expect((await modifier(enseignant, await nouveau(), ["Premier point"])).body.code).toBe("POINT_AJOUTE");
    });

    test("droits : ni un étudiant, ni un autre enseignant ; un étudiant hors de la classe reçoit 404", async () => {
        const id = await nouveau({ points_a_verifier: POINTS });
        expect((await modifier(amina, id, null)).status).toBe(403);
        expect((await modifier(autreEnseignant, id, null)).status).toBe(404);
        expect((await modifier(enseignant, 999999, null)).status).toBe(404);
        const horsClasse = await (await loginAs(etranger)).get(`/api/devoirs/${id}/fichier`);
        expect(horsClasse.status).toBe(404);
        expect(JSON.stringify(horsClasse.body)).not.toContain(POINTS[0]);
        expect((await fiche(enseignant, id)).devoir.points_a_verifier).toEqual(POINTS);
    });
});

test("préremplissage : le dernier devoir de la même classe, jamais une autre classe ni un autre enseignant", async () => {
    await nouveau({ points_a_verifier: ["Ancien"] });
    await nouveau({ points_a_verifier: ["Récent"] });
    expect((await derniers(enseignant)).body).toEqual({ points_a_verifier: ["Récent"] });
    expect((await derniers(enseignant, fixture.autreGroupe.id_groupe)).body.points_a_verifier).toBeNull();
    expect((await derniers(enseignant, null)).body.points_a_verifier).toBeNull();
    // La classe d'un autre et un module inconnu répondent pareil
    expect((await derniers(autreEnseignant)).status).toBe(404);
    expect((await derniers(amina)).status).toBe(403);
    const prof = await loginAs(enseignant);
    const module = `id_cours=${fixture.cours.id_cours}`;
    for (const faute of ["", "id_cours=abc", `${module}&${module}`, `${module}&id_groupe=`, `${module}&id_groupe=1&id_groupe=2`, `${module}&id_user=1`]) {
        expect((await prof.get(`/api/devoirs/points-a-verifier?${faute}`)).status).toBe(400);
    }
    expect((await prof.get("/api/devoirs/points-a-verifier?id_cours=999999")).status).toBe(404);
    expect((await prof.get(`/api/devoirs/points-a-verifier?${module}&id_groupe=999999`)).status).toBe(404);
});

test("interrupteur éteint : ni écriture ni changement, un devoir sans point passe, les points écrits restent lus", async () => {
    const id = await nouveau({ points_a_verifier: POINTS });
    process.env.POINTS_A_VERIFIER_ACTIFS = "false";
    const fermees = [await creer({ points_a_verifier: POINTS }), await modifier(enseignant, id, null), await derniers(enseignant)];
    expect(fermees.map((r) => [r.status, r.body.code])).toEqual(Array(3).fill([503, "POINTS_A_VERIFIER_FERMES"]));
    expect((await creer()).status).toBe(201);
    expect((await fiche(amina, id)).devoir.points_a_verifier).toEqual(POINTS);
});

test("0138 : rejouable ; le retour arrière est refusé tant qu'un point est écrit, puis possible sans toucher aux devoirs", async () => {
    await nouveau({ points_a_verifier: POINTS });
    await up({ queryInterface });
    await expect(down({ queryInterface })).rejects.toThrow("0138");
    await Devoir.update({ points_a_verifier: null }, { where: {} });
    const avant = await Devoir.count();
    await down({ queryInterface });
    expect((await queryInterface.describeTable("Devoirs")).points_a_verifier).toBeUndefined();
    await down({ queryInterface });
    await up({ queryInterface });
    expect(await Devoir.count({ where: { points_a_verifier: null } })).toBe(avant);
});
