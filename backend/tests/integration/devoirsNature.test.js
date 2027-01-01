// Rôle : nature du travail d'un devoir (COU-19), sur la vraie base : création, copies acceptées et refusées, changement après la publication, droits et migration 0140.
import { resetDatabase, closeDatabase, createUser, createPlanningFixture, loginAs } from "./helpers/testApp.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { AnneeUniversitaire, Appartenir, CoursComposante, Devoir, DevoirRendu, Enseignement, EnseignementEnseignant, FichierDevoir, Periode } from "../../models/index.js";
import { configurerS3DeTest, installerFauxS3 } from "../helpers/fauxS3.js";
import { imagePng } from "../helpers/fichiers.js";
import { creerDocx, creerPptx } from "../helpers/supports.js";
import sequelize from "../../config/db.js";
import { down, up } from "../../migrations/0140-nature-devoirs.js";

const FICHIERS = {
    pdf: ["application/pdf", Buffer.from("%PDF-1.7\n%dossier-2099\n")],
    docx: ["application/vnd.openxmlformats-officedocument.wordprocessingml.document", await creerDocx(["Dossier 2099"])],
    pptx: ["application/vnd.openxmlformats-officedocument.presentationml.presentation", await creerPptx([["Dossier 2099"]])],
    png: ["image/png", imagePng],
};
const ACCEPTES = { rapport: ["pdf", "docx"], presentation: ["pdf", "pptx"], manuscrit: ["pdf", "png"], autre: ["pdf", "docx", "pptx", "png"] };
const ATTENDU = { rapport: "un rapport, en PDF ou en Word (.docx)", presentation: "une présentation, en PowerPoint (.pptx) ou en PDF", manuscrit: "un travail écrit à la main, en photo (JPEG, PNG ou WebP) ou en PDF" };
const ANCIEN = process.env.DEVOIRS_FICHIER_ACTIFS;
const queryInterface = sequelize.getQueryInterface();

let enseignant;
let autreEnseignant;
let amina;
let etranger;
let fixture;
let faux;
let retirerConfiguration;

const deposer = async (compte, id, famille, { contenu = FICHIERS[famille][1], plus = "" } = {}) => {
    const client = await loginAs(compte);
    return client.agent.put(`/api/devoirs/${id}/copie?nom=${famille}${plus}`).set("X-CSRF-Token", client.csrf).set("Content-Type", FICHIERS[famille][0]).send(contenu);
};
const creer = async (plus = {}) =>
    (await loginAs(enseignant)).send("post", "/api/devoirs", { type: "fichier", titre: "Dossier 2099", id_cours: fixture.cours.id_cours, id_groupe: fixture.groupe.id_groupe, date_limite: new Date(Date.now() + 864e5).toISOString(), ...plus });
const nouveau = async (nature) => (await creer({ nature })).body.devoir.id;
const modifier = async (compte, id, corps = { nature: "autre" }) => (await loginAs(compte)).send("put", `/api/devoirs/${id}/nature`, corps);
const natureLue = async (compte, id) => (await (await loginAs(compte)).get(`/api/devoirs/${id}/fichier`)).body.devoir.nature;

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
    if (ANCIEN === undefined) delete process.env.DEVOIRS_FICHIER_ACTIFS;
    else process.env.DEVOIRS_FICHIER_ACTIFS = ANCIEN;
    faux?.retirer();
    retirerConfiguration?.();
    await closeDatabase();
});

beforeEach(() => {
    process.env.DEVOIRS_FICHIER_ACTIFS = "true";
    resetRateLimiters();
    faux = installerFauxS3();
});

test("création : la nature se lit dans la fiche et dans la liste ; « autre » ou rien s'enregistre vide", async () => {
    const id = await nouveau("rapport");
    expect(await natureLue(amina, id)).toBe("rapport");
    for (const compte of [amina, enseignant]) {
        const liste = (await (await loginAs(compte)).get("/api/devoirs/fichiers")).body.data;
        expect(liste.find((d) => d.id === id).nature).toBe("rapport");
    }
    for (const nature of [undefined, null, "autre"]) expect((await creer({ nature })).body.devoir.nature).toBeNull();
    const avant = await Devoir.count();
    for (const faute of ["Rapport", "pdf", "constructor", 1, ["rapport"], { nature: "rapport" }]) expect((await creer({ nature: faute })).status).toBe(400);
    expect(await Devoir.count()).toBe(avant);
});

describe.each(Object.keys(ACCEPTES))("copie d'un devoir « %s »", (nature) => {
    test("ses formats passent, les autres sont refusés avec ce qu'il faut envoyer, et rien n'est rangé", async () => {
        const id = await nouveau(nature);
        const refuses = Object.keys(FICHIERS).filter((f) => !ACCEPTES[nature].includes(f));
        for (const famille of refuses) {
            const refus = await deposer(amina, id, famille, { plus: "&nature=autre" });
            expect(refus.status).toBe(400);
            expect(refus.body.message).toContain(ATTENDU[nature]);
        }
        expect(await FichierDevoir.count({ where: { id_devoir: id } })).toBe(0);
        expect(await DevoirRendu.count({ where: { id_devoir: id } })).toBe(0);
        for (const famille of ACCEPTES[nature]) expect((await deposer(amina, id, famille)).status).toBe(200);
        // Une photo annoncée comme un PDF : le contenu est lu
        expect((await deposer(amina, id, "pdf", { contenu: imagePng })).status).toBe(400);
    });
});

test("l'énoncé de l'enseignant garde tous ses formats", async () => {
    const id = await nouveau("rapport");
    const client = await loginAs(enseignant);
    const enonce = await client.agent.put(`/api/devoirs/${id}/enonce?nom=enonce.pptx`).set("X-CSRF-Token", client.csrf).set("Content-Type", FICHIERS.pptx[0]).send(FICHIERS.pptx[1]);
    expect(enonce.status).toBe(200);
});

describe("après la publication", () => {
    test("« autre travail » ouvre tous les formats, et se rejoue", async () => {
        const id = await nouveau("rapport");
        expect((await deposer(amina, id, "png")).status).toBe(400);
        const change = await modifier(enseignant, id);
        expect([change.status, change.body.devoir.nature]).toEqual([200, null]);
        expect((await modifier(enseignant, id)).status).toBe(200);
        expect((await deposer(amina, id, "png")).status).toBe(200);
    });

    test("toute autre nature est refusée, un corps douteux aussi", async () => {
        const id = await nouveau("rapport");
        const libre = await nouveau("autre");
        for (const [cible, nature] of [[id, "presentation"], [id, "rapport"], [libre, "rapport"]]) {
            const refus = await modifier(enseignant, cible, { nature });
            expect([refus.status, refus.body.code]).toEqual([400, "NATURE_FIGEE"]);
        }
        for (const corps of [{}, [], { nature: null }, { nature: "pdf" }, { nature: ["autre"] }, { nature: "autre", titre: "Autre" }]) expect((await modifier(enseignant, id, corps)).status).toBe(400);
        expect((await modifier(enseignant, "1e0")).status).toBe(404);
        expect([await natureLue(enseignant, id), await natureLue(enseignant, libre)]).toEqual(["rapport", null]);
    });

    test("droits : ni un étudiant, ni un autre enseignant ; un étudiant hors de la classe reçoit 404", async () => {
        const id = await nouveau("rapport");
        expect((await modifier(amina, id)).status).toBe(403);
        expect((await modifier(autreEnseignant, id)).status).toBe(404);
        expect((await modifier(enseignant, 999999)).status).toBe(404);
        // Hors de la classe, même un format refusé répond 404 : la nature ne se devine pas
        expect((await deposer(etranger, id, "png")).status).toBe(404);
        expect(await natureLue(enseignant, id)).toBe("rapport");
    });
});

test("0140 : rejouable ; le retour arrière est refusé tant qu'un devoir porte une nature, puis possible sans toucher aux devoirs", async () => {
    await nouveau("rapport");
    await up({ queryInterface });
    await expect(down({ queryInterface })).rejects.toThrow("0140");
    await Devoir.update({ nature: null }, { where: {} });
    const avant = await Devoir.count();
    await down({ queryInterface });
    expect((await queryInterface.describeTable("Devoirs")).nature).toBeUndefined();
    await down({ queryInterface });
    await up({ queryInterface });
    expect(await Devoir.count({ where: { nature: null } })).toBe(avant);
});
