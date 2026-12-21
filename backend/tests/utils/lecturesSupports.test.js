/** Contrôles COU-05 en mémoire, avec les vrais services, résolveurs et règles de groupes. */
import { jest } from "@jest/globals";
import { Op } from "sequelize";
import { dansEtablissement } from "../../contexte/etablissement.js";
import { enregistrerEtablissement, oublierEtablissements } from "../../middleware/etablissementMiddleware.js";

const mesClasses = jest.fn();
const peutViserClasse = jest.fn();
jest.unstable_mockModule("../../services/planning/mesClasses.js", () => ({ mesClasses, peutViserClasse }));

const { etudiantsDuReleve, peutVoirLecteurs } = await import("../../services/cours/droits.js");
const { enregistrerOuverture, lecteursDuSupport, permissionsLectures } = await import("../../services/cours/lecturesSupports.js");
const { ouvrirSupport } = await import("../../services/cours/supports.js");
const { definirClientStudyLib } = await import("../../services/cours/studylib.js");
const { purgerOuverturesDesEcoles } = await import("../../services/taches/periodiques.js");
const { default: routes } = await import("../../routes/espaceCoursRoutes.js");
const { authenticateToken } = await import("../../middleware/authMiddleware.js");

const maintenant = new Date("2027-03-05T13:14:15.123Z");
const echeance = new Date("2026-12-05T13:14:15.123Z");
const enseignant = { id_user: 1, role: "enseignant" };
const etudiant = { id_user: 2, role: "etudiant", actif: true, nom: "Un", prenom: "Étudiant" };
const etudiantInactif = { ...etudiant, id_user: 3, actif: false };
const ancienEtudiant = { ...etudiant, id_user: 4 };
const exterieur = { ...etudiant, id_user: 5 };
const admin = { id_user: 6, role: "admin" };
const cours = { id_cours: 20, id_filiere: 30 };
const groupes = [
    { id_groupe: 10, id_annee: 1 },
    { id_groupe: 11, id_annee: 1, id_groupe_parent: 10 },
    { id_groupe: 12, id_annee: 2, id_groupe_parent: 10 },
    { id_groupe: 13, id_annee: 1 },
].map((groupe) => ({ ...groupe, id_filiere: 30 }));
const inscriptions = [
    [2, 10], [2, 11], [3, 11], [4, 12], [5, 13],
].map(([id_user_etudiant, id_groupe]) => ({ id_user_etudiant, id_groupe }));
const comptes = [etudiant, etudiantInactif, ancienEtudiant, exterieur];
const correspond = (objet, where) => Object.entries(where).every(([cle, valeur]) =>
    Array.isArray(valeur) ? valeur.includes(objet[cle]) : objet[cle] === valeur
);
const supportDe = (groupe = 10) => ({
    id_support: 40, type: "lien", visible: true, url: "https://exemple.test/support",
    section: { id_cours: cours.id_cours, id_groupe: groupe, visible: true },
});

const ecole = (nom, actif = true, support = supportDe()) => ({
    nom,
    sequelize: {
        config: { database: nom },
        transaction: jest.fn(async (fn) => fn({})),
        query: jest.fn(async (sql) => sql.includes("GET_LOCK") ? [{ obtenu: 1 }] : []),
    },
    modeles: {
        ConfigurationEtablissement: { findByPk: jest.fn(async () => ({ lectures_supports_actives: actif })) },
        SupportCours: { findByPk: jest.fn(async (id) => id === support.id_support ? support : null) },
        Cours: { findByPk: jest.fn(async () => cours) },
        Groupe: {
            findByPk: jest.fn(async (id) => groupes.find((g) => g.id_groupe === id)),
            findAll: jest.fn(async ({ where }) => groupes.filter((g) => correspond(g, where))),
        },
        AnneeUniversitaire: { findOne: jest.fn(async () => ({ id_annee: 1 })) },
        Appartenir: {
            count: jest.fn(async ({ where }) => inscriptions.filter((ligne) => correspond(ligne, where)).length),
            findAll: jest.fn(async ({ where }) => inscriptions.filter((ligne) => correspond(ligne, where))),
        },
        Users: { findAll: jest.fn(async ({ where }) => comptes.filter((compte) => correspond(compte, where))) },
        LectureSupportCours: { findAll: jest.fn(async () => []), destroy: jest.fn(async () => 0) },
    },
});

let a;
const dansA = (fn) => dansEtablissement(a, fn);

beforeEach(() => {
    a = ecole("a");
    mesClasses.mockReset().mockResolvedValue([{ id_cours: 20, id_groupe: 10 }]);
    peutViserClasse.mockReset().mockResolvedValue(true);
});

afterEach(() => {
    definirClientStudyLib();
    oublierEtablissements();
    jest.restoreAllMocks();
});

test.each([["post", "ouvrir"], ["get", "lecteurs"]])("la route %s %s impose la session avant le traitement", (methode, operation) => {
    const couche = routes.stack.find(({ route }) => route?.path === `/supports-cours/:id/${operation}` && route.methods[methode]);
    expect(couche.route.stack[0].handle).toBe(authenticateToken);
});

test("enseignant affecté : groupe direct et descendant, dans le même cours", async () => {
    await expect(dansA(() => peutVoirLecteurs(enseignant, 20, 10))).resolves.toBe(true);
    await expect(dansA(() => peutVoirLecteurs(enseignant, 20, 11))).resolves.toBe(true);
});

test.each([[19, 10], [20, 11], [20, 13]])("hors affectation : couple cours-groupe %i/%i", async (id_cours, id_groupe) => {
    mesClasses.mockResolvedValue([{ id_cours, id_groupe }]);
    await expect(dansA(() => lecteursDuSupport(enseignant, 40))).rejects.toMatchObject({ status: 404, message: "Support introuvable" });
    expect(a.modeles.LectureSupportCours.findAll).not.toHaveBeenCalled();
});

test("responsable de filière sans affectation : son droit de gestion ne donne pas le relevé", async () => {
    mesClasses.mockResolvedValue([]);
    await expect(dansA(() => ouvrirSupport(enseignant, 40))).resolves.toBe(supportDe().url);
    expect(peutViserClasse).toHaveBeenCalled();
    await expect(dansA(() => lecteursDuSupport(enseignant, 40))).rejects.toMatchObject({ status: 404 });
});

test.each([admin, etudiant, exterieur])("le compte $id_user ne peut pas consulter de relevé", async (acteur) => {
    await expect(dansA(() => peutVoirLecteurs(acteur, 20, 10))).resolves.toBe(false);
    await expect(dansA(() => lecteursDuSupport(acteur, 40))).rejects.toMatchObject({ status: 404, message: "Support introuvable" });
    expect(a.modeles.SupportCours.findByPk).not.toHaveBeenCalled();
});

test("support inconnu et école éteinte : même 404 et aucun nom rendu", async () => {
    await expect(dansA(() => lecteursDuSupport(enseignant, 401))).rejects.toMatchObject({ status: 404, message: "Support introuvable" });
    const b = ecole("b", false);
    await expect(dansEtablissement(b, () => lecteursDuSupport(enseignant, 40))).rejects.toMatchObject({ status: 404, message: "Support introuvable" });
    expect(b.modeles.SupportCours.findByPk).not.toHaveBeenCalled();
});

test("effectif actif, dédupliqué et dans l'année courante", async () => {
    await expect(dansA(() => etudiantsDuReleve(10))).resolves.toEqual([etudiant]);
    await expect(dansA(() => etudiantsDuReleve(12))).resolves.toEqual([]);
    expect(a.modeles.Users.findAll).toHaveBeenCalledWith(expect.objectContaining({
        where: { id_user: [2, 3], actif: true, role: "etudiant" },
    }));
});

test("sans année courante, aucun effectif historique n'est rouvert", async () => {
    a.modeles.AnneeUniversitaire.findOne.mockResolvedValue(null);
    await expect(dansA(() => etudiantsDuReleve(10))).resolves.toEqual([]);
    await dansA(() => enregistrerOuverture(etudiant, supportDe(), maintenant));
    expect(a.sequelize.query).not.toHaveBeenCalled();
});

test("le relevé ne demande que les traces valides de ce support et présente le jour local", async () => {
    a.modeles.LectureSupportCours.findAll.mockResolvedValue([{ id_user_etudiant: 2, ouvert_le: maintenant }]);
    await expect(dansA(() => lecteursDuSupport(enseignant, 40, maintenant))).resolves.toEqual([
        { id_user: 2, nom: "Un", prenom: "Étudiant", ouvert_le: "2027-03-05" },
    ]);
    expect(a.modeles.LectureSupportCours.findAll).toHaveBeenCalledWith(expect.objectContaining({
        where: { id_support: 40, id_user_etudiant: [2], ouvert_le: { [Op.gt]: echeance } },
    }));
});

test("les informations de classe ne signalent le relevé qu'aux rôles et comptes concernés", async () => {
    await expect(dansA(() => permissionsLectures(enseignant, 20, 10))).resolves.toEqual({ peut_voir_ouvertures: true });
    await expect(dansA(() => permissionsLectures(etudiant, 20, 10))).resolves.toEqual({ suivi_ouvertures: true });
    await expect(dansA(() => permissionsLectures(admin, 20, 10))).resolves.toEqual({});
    await expect(dansA(() => permissionsLectures(exterieur, 20, 10))).resolves.toEqual({});
});

test.each([enseignant, admin, etudiantInactif, ancienEtudiant, exterieur])("aucune écriture pour le compte $id_user", async (acteur) => {
    await dansA(() => enregistrerOuverture(acteur, supportDe(), maintenant));
    expect(a.sequelize.query).not.toHaveBeenCalled();
});

test("un rôle enseignant n'entre pas dans le suivi même si son identifiant est celui d'un inscrit", async () => {
    await dansA(() => enregistrerOuverture({ ...etudiant, role: "enseignant" }, supportDe(), maintenant));
    expect(a.modeles.ConfigurationEtablissement.findByPk).not.toHaveBeenCalled();
    expect(a.sequelize.query).not.toHaveBeenCalled();
});

test("l'adresse historique reste disponible sans écriture et le réglage est relu dans chaque école", async () => {
    const b = ecole("b", false);
    await expect(dansA(() => ouvrirSupport(etudiant, 40))).resolves.toBe(supportDe().url);
    await expect(dansEtablissement(b, () => ouvrirSupport(etudiant, 40, { suivre: true }))).resolves.toBe(supportDe().url);
    expect(b.sequelize.query).not.toHaveBeenCalled();
    expect(a.sequelize.query).not.toHaveBeenCalled();
});

test("l'écriture transmet à MySQL l'instant et la limite en UTC à la milliseconde", async () => {
    await dansA(() => enregistrerOuverture(etudiant, supportDe(), maintenant));
    expect(a.sequelize.query).toHaveBeenCalledWith(expect.stringContaining("ON DUPLICATE KEY UPDATE"), {
        replacements: [40, 2, "2027-03-05 13:14:15.123", "2026-12-05 13:14:15.123", "2027-03-05 13:14:15.123"],
        logging: false,
    });
});

test.each(["support", "section"])("masquage du %s : aucun accès ni écriture", async (masque) => {
    const support = supportDe();
    (masque === "support" ? support : support.section).visible = false;
    a = ecole("a", true, support);
    await expect(dansA(() => ouvrirSupport(etudiant, 40, { suivre: true }))).rejects.toMatchObject({ status: 404 });
    expect(a.sequelize.query).not.toHaveBeenCalled();
    await expect(dansA(() => ouvrirSupport(enseignant, 40, { suivre: true }))).resolves.toBe(support.url);
    expect(a.sequelize.query).not.toHaveBeenCalled();
});

test("un étudiant hors groupe obtient un refus avant toute tentative de suivi", async () => {
    await expect(dansA(() => ouvrirSupport(exterieur, 40, { suivre: true }))).rejects.toMatchObject({ status: 404 });
    expect(a.modeles.ConfigurationEtablissement.findByPk).not.toHaveBeenCalled();
    expect(a.sequelize.query).not.toHaveBeenCalled();
});

test("signature StudyLib refusée : aucune tentative de suivi", async () => {
    a = ecole("a", true, { ...supportDe(), type: "document", id_document: "document-fictif" });
    definirClientStudyLib(async () => new Response("{}", { status: 404 }));
    await expect(dansA(() => ouvrirSupport(etudiant, 40, { suivre: true }))).rejects.toMatchObject({ status: 404 });
    expect(a.modeles.ConfigurationEtablissement.findByPk).not.toHaveBeenCalled();
    expect(a.sequelize.query).not.toHaveBeenCalled();
});

test("échec d'écriture : l'adresse est délivrée et le journal ne contient pas les données de l'erreur", async () => {
    const journal = jest.spyOn(console, "error").mockImplementation(() => {});
    a.sequelize.query.mockRejectedValue(new Error("identifiant et adresse de test"));
    await expect(dansA(() => ouvrirSupport(etudiant, 40, { suivre: true }))).resolves.toBe(supportDe().url);
    expect(journal).toHaveBeenCalledWith("COU-05 : échec de l'enregistrement d'une ouverture");
});

test("échec de lecture : réponse 503 et diagnostic sans données du relevé", async () => {
    const journal = jest.spyOn(console, "error").mockImplementation(() => {});
    a.modeles.LectureSupportCours.findAll.mockRejectedValue(new Error("ligne SQL de test"));
    await expect(dansA(() => lecteursDuSupport(enseignant, 40))).rejects.toMatchObject({ status: 503 });
    expect(journal).toHaveBeenCalledWith("COU-05 : échec de la consultation des ouvertures");
});

test("purge par école, y compris éteinte, avec reprise après indisponibilité et dédoublonnage des hôtes", async () => {
    const b = ecole("b", false);
    enregistrerEtablissement("a.exemple.test", a);
    enregistrerEtablissement("alias-a.exemple.test", a);
    enregistrerEtablissement("b.exemple.test", b);
    // La base par défaut réelle ne doit pas être contactée par ce test.
    const { etablissementParDefaut } = await import("../../contexte/etablissement.js");
    jest.spyOn(etablissementParDefaut().sequelize, "transaction").mockResolvedValue({ faite: false });
    jest.spyOn(console, "error").mockImplementation(() => {});
    jest.spyOn(console, "log").mockImplementation(() => {});
    a.sequelize.transaction.mockRejectedValueOnce(new Error("base indisponible"));
    await purgerOuverturesDesEcoles(maintenant);
    expect(a.modeles.LectureSupportCours.destroy).not.toHaveBeenCalled();
    expect(b.modeles.LectureSupportCours.destroy).toHaveBeenCalledWith({ where: { ouvert_le: { [Op.lte]: echeance } } });
    await purgerOuverturesDesEcoles(maintenant);
    expect(a.modeles.LectureSupportCours.destroy).toHaveBeenCalledTimes(1);
    expect(b.modeles.LectureSupportCours.destroy).toHaveBeenCalledTimes(2);
});
