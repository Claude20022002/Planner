/** Contrat HTTP, écriture atomique et migration du relevé d'ouvertures COU-05 sur MySQL. */
import { jest } from "@jest/globals";
import sequelize from "../../config/db.js";
import { etablissementParDefaut } from "../../contexte/etablissement.js";
import {
    AnneeUniversitaire, Appartenir, ConfigurationEtablissement, CoursComposante, Enseignement,
    EnseignementEnseignant, Groupe, LectureSupportCours, ResponsableFiliere, SectionCours, SupportCours,
} from "../../models/index.js";
import { down, up } from "../../migrations/0102-lectures-support-cours.js";
import { enregistrerOuverture, lecteursDuSupport, purgerLecturesSupports } from "../../services/cours/lecturesSupports.js";
import { definirClientStudyLib } from "../../services/cours/studylib.js";
import { aujourdhui } from "../../services/planning/affectationRules.js";
import { anonymous, closeDatabase, createPlanningFixture, createUser, loginAs, PASSWORD, resetDatabase } from "./helpers/testApp.js";
jest.setTimeout(120000);

const lien = "https://exemple.test/support";
const jour = 24 * 60 * 60 * 1000;
const maintenant = new Date("2027-03-05T13:14:15.123Z");
const echeance = new Date(maintenant.getTime() - 90 * jour);
const identifiantDocument = "00000000-0000-4000-8000-000000000042";
let admin, principal, coenseignant, responsable, sousGroupe, autreCours, exterieur;
let etudiant, nouveau, ancien, desactive, fixture, td, section, support, supportTd, supportDocument;

const activer = (valeur) => ConfigurationEtablissement.update({ lectures_supports_actives: valeur }, { where: { id: 1 } });
const endpoint = (support, operation) => `/api/supports-cours/${support.id_support}/${operation}`;
const ouvrir = (client, support, corps = {}) => client.send("post", endpoint(support, "ouvrir"), corps);
const lire = (client, support) => client.get(endpoint(support, "lecteurs"));
const inscrire = (user, groupe) => Appartenir.create({ id_groupe: groupe.id_groupe, id_user_etudiant: user.id_user });

const affecter = async (cours, groupe, titulaires) => {
    const [composante] = await CoursComposante.findOrCreate({
        where: { id_cours: cours.id_cours, type: "CM" }, defaults: { volume_heures: 20, niveau_groupe: "promotion" },
    });
    const enseignement = await Enseignement.create({ id_composante: composante.id_composante, heures_prevues: 20 });
    await enseignement.setGroupes([groupe.id_groupe]);
    for (const [index, user] of titulaires.entries()) {
        await EnseignementEnseignant.create({
            id_enseignement: enseignement.id_enseignement, id_user: user.id_user,
            role: index === 0 ? "principal" : "co_enseignant", statut_service: "accepte",
        });
    }
};

beforeAll(async () => {
    await resetDatabase({ reconstruire: true });
    admin = await createUser("admin");
    principal = await createUser("enseignant");
    coenseignant = await createUser("enseignant");
    responsable = await createUser("enseignant");
    sousGroupe = await createUser("enseignant");
    autreCours = await createUser("enseignant");
    exterieur = await createUser("enseignant");
    etudiant = await createUser("etudiant");
    nouveau = await createUser("etudiant");
    ancien = await createUser("etudiant");
    desactive = await createUser("etudiant", { actif: false });

    await AnneeUniversitaire.create({ libelle: "2026-2027", date_debut: "2026-09-01", date_fin: "2027-08-31", active: true });
    await AnneeUniversitaire.create({ libelle: "2025-2026", date_debut: "2025-09-01", date_fin: "2026-08-31" });
    fixture = await createPlanningFixture({ admin });
    const autre = await createPlanningFixture({ admin: await createUser("admin") });
    const groupeEnfant = (nom_groupe, annee_scolaire) => Groupe.create({
        nom_groupe, annee_scolaire, niveau: "1A", type_groupe: "td",
        id_filiere: fixture.filiere.id_filiere, id_groupe_parent: fixture.groupe.id_groupe,
    });
    td = await groupeEnfant("TD actuel", "2026-2027");
    const ancienTd = await groupeEnfant("TD ancien", "2025-2026");
    await inscrire(etudiant, fixture.groupe);
    await inscrire(etudiant, td);
    await inscrire(nouveau, td);
    await inscrire(ancien, ancienTd);
    await inscrire(desactive, td);
    await affecter(fixture.cours, fixture.groupe, [principal, coenseignant]);
    await affecter(fixture.cours, td, [sousGroupe]);
    await affecter(fixture.cours, fixture.autreGroupe, [exterieur]);
    await affecter(autre.cours, fixture.groupe, [autreCours]);
    await ResponsableFiliere.create({ id_user: responsable.id_user, id_filiere: fixture.filiere.id_filiere });

    const creerSection = (groupe) => SectionCours.create({
        id_cours: fixture.cours.id_cours, id_groupe: groupe.id_groupe, titre: "Supports",
    });
    section = await creerSection(fixture.groupe);
    const sectionTd = await creerSection(td);
    support = await SupportCours.create({ id_section: section.id_section, type: "lien", titre: "Lien", url: lien, id_user_auteur: responsable.id_user });
    supportTd = await SupportCours.create({ id_section: sectionTd.id_section, type: "lien", titre: "Lien TD", url: lien });
    supportDocument = await SupportCours.create({ id_section: section.id_section, type: "document", titre: "Document", id_document: identifiantDocument });
});

beforeEach(async () => {
    await LectureSupportCours.destroy({ where: {} });
    await activer(true);
    await section.update({ visible: true, visible_du: null, visible_jusqu_au: null });
    await support.update({ visible: true, visible_du: null, visible_jusqu_au: null });
});
afterEach(() => {
    definirClientStudyLib();
    jest.restoreAllMocks();
});
afterAll(closeDatabase);

test("les deux nouvelles opérations exigent une session, et le POST web exige le jeton CSRF", async () => {
    expect((await anonymous().get(endpoint(support, "lecteurs"))).status).toBe(401);
    expect((await anonymous().post(endpoint(support, "ouvrir")).set("Authorization", "Bearer invalide")).status).toBe(401);
    const client = await loginAs(etudiant);
    expect((await client.agent.post(endpoint(support, "ouvrir"))).status).toBe(403);
    expect(await LectureSupportCours.count()).toBe(0);
});

test("deux demandes d'adresse gardent une ligne, la première date et l'identité de session", async () => {
    const client = await loginAs(etudiant);
    expect((await client.get(endpoint(support, "ouvrir"))).headers["cache-control"]).toBe("no-store");
    expect(await LectureSupportCours.count()).toBe(0);
    const premiere = await ouvrir(client, support, { id_user_etudiant: nouveau.id_user, ouvert_le: "2000-01-01" });
    expect(premiere.status).toBe(200);
    expect(premiere.body).toEqual({ url: lien });
    expect(premiere.headers["cache-control"]).toBe("no-store");
    const trace = await LectureSupportCours.findOne({ raw: true });
    const resultats = await Promise.all([ouvrir(client, support), ouvrir(client, support)]);
    expect(resultats.map((r) => r.status)).toEqual([200, 200]);
    expect(await LectureSupportCours.findAll({ raw: true })).toEqual([{
        id_support: support.id_support, id_user_etudiant: etudiant.id_user, ouvert_le: trace.ouvert_le,
    }]);
    expect(trace.ouvert_le.getUTCFullYear()).toBeGreaterThan(2000);
});

test("premiers accès concurrents : la clé composite ne laisse qu'une ligne, même sans trace initiale", async () => {
    const client = await loginAs(etudiant);
    const mobile = await anonymous().post("/api/auth/login").set("X-Client", "mobile").send({ email: etudiant.email, password: PASSWORD });
    expect(mobile.status).toBe(200);
    const [a, b] = await Promise.all([
        ouvrir(client, support),
        anonymous().post(endpoint(support, "ouvrir")).set("Authorization", `Bearer ${mobile.body.access_token}`),
    ]);
    expect([a.status, b.status]).toEqual([200, 200]);
    expect(await LectureSupportCours.count()).toBe(1);
});

test("enseignant, coenseignant et affectation par le parent : le relevé répond avec no-store", async () => {
    for (const user of [principal, coenseignant]) {
        const client = await loginAs(user);
        for (const cible of [support, supportTd]) {
            const reponse = await lire(client, cible);
            expect(reponse.status).toBe(200);
            expect(reponse.headers["cache-control"]).toBe("no-store");
        }
    }
});

test("auteur responsable, hors affectation, sous-groupe, admin et étudiant reçoivent le 404 du support inconnu", async () => {
    const inconnu = await lire(await loginAs(principal), { id_support: 999999 });
    expect(inconnu.status).toBe(404);
    const recherche = jest.spyOn(etablissementParDefaut().modeles.SupportCours, "findByPk");
    for (const user of [responsable, autreCours, exterieur, sousGroupe, admin, etudiant, ancien]) {
        recherche.mockClear();
        const reponse = await lire(await loginAs(user), support);
        expect(reponse.status).toBe(404);
        expect(reponse.body).toEqual(inconnu.body);
        if (user.role !== "enseignant") expect(recherche).not.toHaveBeenCalled();
    }
});

test("effectif dédupliqué, actuel et actif, sans heures, puis retrait d'un étudiant déplacé", async () => {
    await ouvrir(await loginAs(etudiant), support);
    const client = await loginAs(coenseignant);
    const liste = (await lire(client, support)).body;
    expect(liste).toHaveLength(2);
    expect(liste).toContainEqual({ id_user: etudiant.id_user, nom: etudiant.nom, prenom: etudiant.prenom, ouvert_le: aujourdhui() });
    expect(liste).toContainEqual({ id_user: nouveau.id_user, nom: nouveau.nom, prenom: nouveau.prenom, ouvert_le: null });
    const where = { id_user_etudiant: etudiant.id_user };
    await Appartenir.destroy({ where });
    await inscrire(etudiant, fixture.autreGroupe);
    try {
        expect((await lire(client, support)).body.map((e) => e.id_user)).toEqual([nouveau.id_user]);
        expect((await ouvrir(await loginAs(etudiant), support)).status).toBe(404);
    } finally {
        await Appartenir.destroy({ where });
        await inscrire(etudiant, fixture.groupe);
        await inscrire(etudiant, td);
    }
});

test("un ancien groupe peut garder son adresse historique et ne déclenche aucune trace", async () => {
    const client = await loginAs(ancien);
    expect((await ouvrir(client, support)).status).toBe(200);
    expect(await LectureSupportCours.count()).toBe(0);
});

test("école éteinte : adresse disponible, pas de relevé, y compris en présence d'une trace", async () => {
    const client = await loginAs(etudiant);
    await ouvrir(client, support);
    expect(await LectureSupportCours.count()).toBe(1);
    await activer(false);
    expect((await ouvrir(await loginAs(nouveau), support)).status).toBe(200);
    expect((await lire(await loginAs(principal), support)).status).toBe(404);
    expect(await LectureSupportCours.count()).toBe(1);
});

test("la vue de classe indique seulement le droit ou le suivi et ne collecte rien", async () => {
    const chemin = `/api/classes/${fixture.cours.id_cours}/${fixture.groupe.id_groupe}/supports`;
    const coursEtudiant = await (await loginAs(etudiant)).get(chemin);
    const coursProf = await (await loginAs(principal)).get(chemin);
    expect(coursEtudiant.status).toBe(200);
    expect(coursEtudiant.body).toMatchObject({ suivi_ouvertures: true });
    expect(coursEtudiant.body).not.toHaveProperty("peut_voir_ouvertures");
    expect(coursProf.status).toBe(200);
    expect(coursProf.body).toMatchObject({ peut_voir_ouvertures: true });
    expect(coursProf.body.sections[0].supports[0]).not.toHaveProperty("lecteurs");
    expect(await LectureSupportCours.count()).toBe(0);
});

test("dates incluses, section fermée ou support masqué : seul l'étudiant qui obtient l'adresse est suivi", async () => {
    const client = await loginAs(etudiant);
    await section.update({ visible: false });
    expect((await ouvrir(client, support)).status).toBe(404);
    await section.update({ visible: true });
    await support.update({ visible: false });
    expect((await ouvrir(client, support)).status).toBe(404);
    const reglage = jest.spyOn(etablissementParDefaut().modeles.ConfigurationEtablissement, "findByPk");
    expect((await ouvrir(await loginAs(principal), support)).status).toBe(200);
    expect(reglage).not.toHaveBeenCalledWith(1, { attributes: ["lectures_supports_actives"] });
    expect(await LectureSupportCours.count()).toBe(0);
    const aujourdHui = aujourdhui();
    await Promise.all([section, support].map((objet) => objet.update({ visible: true, visible_du: aujourdHui, visible_jusqu_au: aujourdHui })));
    expect((await ouvrir(client, support)).status).toBe(200);
    expect(await LectureSupportCours.count()).toBe(1);
});

test("déposé ou épinglé, un document compte seulement lorsque la signature est délivrée", async () => {
    const client = await loginAs(etudiant);
    definirClientStudyLib(async () => new Response("{}", { status: 404 }));
    expect((await ouvrir(client, supportDocument)).status).toBe(404);
    expect(await LectureSupportCours.count()).toBe(0);
    definirClientStudyLib(async () => Response.json({ url: lien }));
    expect((await ouvrir(client, supportDocument)).body).toEqual({ url: lien });
    const epingle = await SupportCours.create({
        id_section: section.id_section, type: "document", titre: "Épinglé", id_document: identifiantDocument, dans_bibliotheque: true,
    });
    try {
        expect((await ouvrir(client, epingle)).status).toBe(200);
        expect(await LectureSupportCours.count()).toBe(2);
    } finally {
        await epingle.destroy();
    }
});

test("deux ouvertures distinctes dans la période gardent la première date", async () => {
    const premiereDate = new Date("2027-03-05T13:14:15.000Z");
    const avecSection = { id_support: support.id_support, section };
    await enregistrerOuverture(etudiant, avecSection, premiereDate);
    await enregistrerOuverture(etudiant, avecSection, new Date(premiereDate.getTime() + jour));
    expect((await LectureSupportCours.findOne({ raw: true })).ouvert_le).toEqual(premiereDate);
});

test("une trace expirée sort du relevé avant la purge", async () => {
    await LectureSupportCours.create({ id_support: support.id_support, id_user_etudiant: etudiant.id_user, ouvert_le: echeance });
    const releve = await lecteursDuSupport(principal, support.id_support, maintenant);
    expect(releve).toContainEqual(expect.objectContaining({ id_user: etudiant.id_user, ouvert_le: null }));
});

test("une trace à échéance exacte est renouvelée dès la prochaine ouverture", async () => {
    const ancienAcces = { id_support: support.id_support, id_user_etudiant: etudiant.id_user, ouvert_le: echeance };
    await LectureSupportCours.create(ancienAcces);
    await enregistrerOuverture(etudiant, { id_support: support.id_support, section }, maintenant);
    expect(await LectureSupportCours.findOne({ raw: true })).toEqual({ ...ancienAcces, ouvert_le: maintenant });
    await LectureSupportCours.create({ ...ancienAcces, id_support: supportTd.id_support });
    expect(await purgerLecturesSupports(maintenant)).toBe(1);
    expect(await purgerLecturesSupports(maintenant)).toBe(0);
    expect(await LectureSupportCours.findAll({ raw: true })).toEqual([{ ...ancienAcces, ouvert_le: maintenant }]);
});

test("cascade à la suppression physique : support et compte", async () => {
    const client = await loginAs(etudiant);
    const temporaire = await SupportCours.create({ id_section: section.id_section, type: "lien", titre: "Temporaire", url: lien });
    expect((await ouvrir(client, temporaire)).status).toBe(200);
    await temporaire.destroy();
    expect(await LectureSupportCours.count()).toBe(0);
    const compte = await createUser("etudiant");
    await inscrire(compte, td);
    expect((await ouvrir(await loginAs(compte), support)).status).toBe(200);
    await compte.destroy();
    expect(await LectureSupportCours.count()).toBe(0);
});

test("migration rejouable sur une base peuplée, vide et éteinte après retour et réapplication", async () => {
    const queryInterface = sequelize.getQueryInterface();
    const contexte = { queryInterface, sequelize };
    await expect(down(contexte)).rejects.toThrow("désactivez");
    await activer(false);
    await down(contexte);
    try {
        expect(await queryInterface.tableExists("LecturesSupportsCours")).toBe(false);
    } finally {
        await up(contexte);
    }
    await up(contexte);
    expect((await ConfigurationEtablissement.findByPk(1)).lectures_supports_actives).toBe(false);
    expect(await LectureSupportCours.count()).toBe(0);
    expect(await SupportCours.findByPk(support.id_support)).not.toBeNull();
});
