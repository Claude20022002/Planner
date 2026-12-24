/**
 * Ouvrir un support de cours dont le document est rangé dans la Bibliothèque de Planner : lien signé
 * par Planner, StudyLib seulement pour un document inconnu de Planner
 * (docs/conception/application/mob-ab-c-supports-planner.md). Sans base ni réseau.
 */
import { jest } from "@jest/globals";
import { dansEtablissement } from "../../contexte/etablissement.js";
import { configurerS3DeTest } from "../helpers/fauxS3.js";

const classeAutorisee = jest.fn();
jest.unstable_mockModule("../../services/cours/droits.js", () => ({
    classeAutorisee, chargerClasse: jest.fn(), groupesVisiblesPar: jest.fn(),
    peutVoirLecteurs: jest.fn(), etudiantsDuReleve: jest.fn(),
    // Ces cas n'ouvrent que des supports : aucun n'appelle la modération
    modereClasse: jest.fn(() => false),
}));

const { ouvrirSupport } = await import("../../services/cours/supports.js");
const { definirClientStudyLib } = await import("../../services/cours/studylib.js");
const { definirClientStockageSupports } = await import("../../services/cours/poidsSupport.js");

const UID = "3f1c2a9e-7b4d-4e21-9c0a-5d6e7f809a1b";
const ADRESSE_STUDYLIB = "https://studylib.test/lien-signe";
const etudiant = { id_user: 8, role: "etudiant" };

const studylib = jest.fn();
const stockage = jest.fn();
let section, support, document, modeles, retirerS3;
const ouvrir = () => dansEtablissement({ nom: "test", modeles }, () => ouvrirSupport(etudiant, 11));

beforeEach(() => {
    retirerS3 = configurerS3DeTest();
    section = { id_section: 10, id_cours: 1, id_groupe: 2, visible: 1 };
    support = { id_support: 11, type: "document", id_document: UID, taille: null, url: null, visible: 1, section };
    document = {
        id_document: 5, uid: UID, id_cours: 1, statut: "publie", portee: "classe",
        cle_fichier: `ecoles/test/bibliotheque/${UID}`, nom_fichier: "plan-du-cours.pdf", type_mime: "application/pdf", taille: 1234,
    };
    modeles = {
        ConfigurationEtablissement: { findByPk: jest.fn(async () => ({ lectures_supports_actives: 0 })) },
        DocumentBibliotheque: { findOne: jest.fn(async ({ where }) => (document && where.uid === document.uid ? document : null)) },
        SupportCours: {
            findByPk: jest.fn(async () => support),
            update: jest.fn(async (champs) => {
                Object.assign(support, champs);
                return [1];
            }),
        },
    };
    classeAutorisee.mockReset().mockResolvedValue({ cours: { id_cours: 1 }, groupe: { id_groupe: 2 }, gere: false });
    studylib.mockReset().mockImplementation(async () => new Response(JSON.stringify({ url: ADRESSE_STUDYLIB }), { status: 200 }));
    stockage.mockReset().mockImplementation(async () => { throw new Error("pas de mesure réseau attendue"); });
    definirClientStudyLib(studylib);
    definirClientStockageSupports(stockage);
});

afterEach(() => {
    retirerS3();
    definirClientStudyLib(null);
    definirClientStockageSupports(null);
});

test("un document de la Bibliothèque de Planner s'ouvre par un lien signé de Planner, sans StudyLib", async () => {
    const url = await ouvrir();
    expect(url.startsWith(`https://fichiers.planner.test/planner/ecoles/test/bibliotheque/${UID}?`)).toBe(true);
    expect(url).toContain("X-Amz-Signature=");
    expect(studylib).not.toHaveBeenCalled();
});

test("la taille vide du support est prise de la ligne du document, sans mesure réseau", async () => {
    await ouvrir();
    expect(support.taille).toBe(1234);
    expect(stockage).not.toHaveBeenCalled();
});

test("un document inconnu de Planner passe toujours par StudyLib", async () => {
    document = null;
    await expect(ouvrir()).resolves.toBe(ADRESSE_STUDYLIB);
    expect(studylib).toHaveBeenCalledTimes(1);
});

test("un identifiant qui n'a pas la forme d'un uid ne lit pas la base et passe par StudyLib", async () => {
    support.id_document = "doc-11";
    await expect(ouvrir()).resolves.toBe(ADRESSE_STUDYLIB);
    expect(modeles.DocumentBibliotheque.findOne).not.toHaveBeenCalled();
});

test("un document publié pour toute l'école s'ouvre aussi depuis un autre cours (épinglage E-9)", async () => {
    Object.assign(document, { id_cours: 99, portee: "ecole", statut: "publie" });
    const url = await ouvrir();
    expect(url.startsWith(`https://fichiers.planner.test/planner/ecoles/test/bibliotheque/${UID}?`)).toBe(true);
    expect(studylib).not.toHaveBeenCalled();
});

test("un document de l'école en attente de modération, d'un autre cours, répond 404", async () => {
    Object.assign(document, { id_cours: 99, portee: "ecole", statut: "en_attente" });
    await expect(ouvrir()).rejects.toMatchObject({ status: 404 });
    expect(studylib).not.toHaveBeenCalled();
});

test("un document de l'école en attente de modération répond 404 même depuis son propre cours (chef, 12 déc.)", async () => {
    Object.assign(document, { portee: "ecole", statut: "en_attente" });
    await expect(ouvrir()).rejects.toMatchObject({ status: 404 });
    expect(studylib).not.toHaveBeenCalled();
});

test("un document de classe en attente de modération s'ouvre depuis son propre cours", async () => {
    document.statut = "en_attente";
    await expect(ouvrir()).resolves.toContain(`/ecoles/test/bibliotheque/${UID}?`);
    expect(studylib).not.toHaveBeenCalled();
});

test("un document de classe d'un autre cours répond 404, sans StudyLib", async () => {
    document.id_cours = 99;
    await expect(ouvrir()).rejects.toMatchObject({ status: 404 });
    expect(studylib).not.toHaveBeenCalled();
});

test("un document refusé par la modération répond 404, sans StudyLib", async () => {
    document.statut = "refuse";
    await expect(ouvrir()).rejects.toMatchObject({ status: 404 });
    expect(studylib).not.toHaveBeenCalled();
});
