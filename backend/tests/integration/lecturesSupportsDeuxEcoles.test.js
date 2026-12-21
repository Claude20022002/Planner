/** Isolation HTTP et purge de COU-05 sur deux bases MySQL aux mêmes identifiants. */
import { jest } from "@jest/globals";
import { Sequelize } from "sequelize";
import request from "supertest";
import app from "../../app.js";
import connexionA from "../../config/db.js";
import { dansEtablissement, etablissementParDefaut } from "../../contexte/etablissement.js";
import { enregistrerEtablissement, oublierEtablissements } from "../../middleware/etablissementMiddleware.js";
import { migrateurPour } from "../../migrations/migrator.js";
import {
    AnneeUniversitaire, Appartenir, ConfigurationEtablissement, Cours, CoursComposante, Enseignement,
    EnseignementEnseignant, Filiere, Groupe, LectureSupportCours, SectionCours, SupportCours,
} from "../../models/index.js";
import { purgerOuverturesDesEcoles } from "../../services/taches/periodiques.js";
import { creerEtablissement } from "./helpers/fabriqueEtablissement.js";
import { closeDatabase, createUser, PASSWORD, resetDatabase } from "./helpers/testApp.js";

jest.setTimeout(180000);

const baseB = "planner_lectures_b_test";
const hoteA = "cours-a.planner.test";
const hoteB = "cours-b.planner.test";
let ecoleA, ecoleB, connexionB, a, b, serveur;

const activer = (ecole, actif) => dansEtablissement(ecole, () => ConfigurationEtablissement.update({
    lectures_supports_actives: actif,
}, { where: { id: 1 } }));

const creerClasse = (ecole, nom) => dansEtablissement(ecole, async () => {
    const prof = await createUser("enseignant");
    const eleve = await createUser("etudiant", { nom });
    const annee = await AnneeUniversitaire.create({ libelle: "2026-2027", date_debut: "2026-09-01", date_fin: "2027-08-31", active: true });
    const filiere = await Filiere.create({ code_filiere: "TEST", nom_filiere: "Filière de test" });
    const ids = { id_filiere: filiere.id_filiere, niveau: "1A" };
    const groupe = await Groupe.create({ ...ids, nom_groupe: "Promotion", annee_scolaire: annee.libelle });
    const cours = await Cours.create({ ...ids, code_cours: "C01", nom_cours: "Cours", volume_horaire: 20, type_cours: "CM", semestre: "S1" });
    await Appartenir.create({ id_user_etudiant: eleve.id_user, id_groupe: groupe.id_groupe });
    const section = await SectionCours.create({ id_cours: cours.id_cours, id_groupe: groupe.id_groupe, titre: "Supports" });
    const url = `https://exemple.test/${nom}`;
    const support = await SupportCours.create({ id_section: section.id_section, type: "lien", titre: "Lien", url });
    const composante = await CoursComposante.create({ id_cours: cours.id_cours, type: "CM", volume_heures: 20 });
    const enseignement = await Enseignement.create({ id_composante: composante.id_composante, heures_prevues: 20 });
    await enseignement.setGroupes([groupe.id_groupe]);
    await EnseignementEnseignant.create({ id_enseignement: enseignement.id_enseignement, id_user: prof.id_user, statut_service: "accepte" });
    return { prof, eleve, support, url };
});

const connecter = async (hote, user, support) => {
    const agent = request.agent(serveur);
    const reponse = await agent.post("/api/auth/login").set("Host", hote).send({ email: user.email, password: PASSWORD });
    expect(reponse.status).toBe(200);
    const csrf = reponse.headers["set-cookie"].find((c) => c.startsWith("csrf_token=")).split(";", 1)[0].slice("csrf_token=".length);
    const chemin = `/api/supports-cours/${support.id_support}`;
    return {
        ouvrir: () => agent.post(`${chemin}/ouvrir`).set("Host", hote).set("X-CSRF-Token", decodeURIComponent(csrf)),
        lire: () => agent.get(`${chemin}/lecteurs`).set("Host", hote),
    };
};

const total = (ecole) => dansEtablissement(ecole, () => LectureSupportCours.count());

beforeAll(async () => {
    await resetDatabase({ neuve: true });
    await connexionA.query(`CREATE DATABASE \`${baseB}\``);
    const { username, password } = connexionA.config;
    connexionB = new Sequelize(baseB, username, password, { ...connexionA.options, logging: false });
    await migrateurPour(connexionB).up();
    ecoleA = etablissementParDefaut();
    ecoleB = creerEtablissement("b", connexionB);
    enregistrerEtablissement(hoteA, ecoleA);
    enregistrerEtablissement(hoteB, ecoleB);
    a = await creerClasse(ecoleA, "Alpha");
    b = await creerClasse(ecoleB, "Beta");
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

test("identifiants identiques, réglages opposés et requêtes mêlées : chacun ses autorisations et ses données", async () => {
    expect(a.support.id_support).toBe(b.support.id_support);
    expect(a.eleve.id_user).toBe(b.eleve.id_user);
    expect(await dansEtablissement(ecoleB, () => ConfigurationEtablissement.findByPk(1))).toMatchObject({ lectures_supports_actives: false });
    await activer(ecoleA, true);
    const etuA = await connecter(hoteA, a.eleve, a.support);
    const etuB = await connecter(hoteB, b.eleve, b.support);
    const profA = await connecter(hoteA, a.prof, a.support);
    const profB = await connecter(hoteB, b.prof, b.support);
    const [ouvertureA, ouvertureB] = await Promise.all([etuA.ouvrir(), etuB.ouvrir()]);
    expect(ouvertureA.status).toBe(200);
    expect(ouvertureB.status).toBe(200);
    expect([ouvertureA.body, ouvertureB.body]).toEqual([{ url: a.url }, { url: b.url }]);
    expect(await total(ecoleA)).toBe(1);
    expect(await total(ecoleB)).toBe(0);
    expect((await profB.lire()).status).toBe(404);
    expect((await profA.lire()).body).toEqual([expect.objectContaining({ nom: "Alpha", ouvert_le: expect.any(String) })]);
    await activer(ecoleA, false);
    await activer(ecoleB, true);
    expect((await profA.lire()).status).toBe(404);
    expect((await profB.lire()).body).toEqual([expect.objectContaining({ nom: "Beta", ouvert_le: null })]);
});

test("la même purge supprime seulement l'expiré dans chaque école et continue après une indisponibilité", async () => {
    const maintenant = new Date("2027-03-05T12:00:00Z");
    const expire = new Date("2026-01-01T00:00:00Z");
    const stocker = (ecole, compte, ouvert_le) => dansEtablissement(ecole, async () => {
        await LectureSupportCours.destroy({ where: {} });
        return LectureSupportCours.create({ id_support: compte.support.id_support, id_user_etudiant: compte.eleve.id_user, ouvert_le });
    });
    await stocker(ecoleA, a, expire);
    await stocker(ecoleB, b, expire);
    const coupure = jest.spyOn(connexionA, "transaction").mockRejectedValueOnce(new Error("indisponibilité simulée"));
    try {
        await purgerOuverturesDesEcoles(maintenant);
        expect(await total(ecoleA)).toBe(1);
        expect(await total(ecoleB)).toBe(0);
    } finally {
        coupure.mockRestore();
    }
    await stocker(ecoleB, b, maintenant);
    await purgerOuverturesDesEcoles(maintenant);
    expect(await total(ecoleA)).toBe(0);
    expect(await total(ecoleB)).toBe(1);
    await stocker(ecoleB, b, expire);
    await purgerOuverturesDesEcoles(maintenant);
    expect(await total(ecoleB)).toBe(0);
});
