// IAG-02, étape 2 (avenant, § 8) : l'assistant par ses routes, client d'IA simulé, sur des bases MySQL jetables.
// Droits et interrupteur ; portée (404) ; gardes ; rien d'écrit dans les séances ; aucun nom ni identifiant chez
// le fournisseur ; proposition appliquée par la route du lot, puis 409 si on la rejoue ; deux écoles.
import { jest } from "@jest/globals";
import crypto from "node:crypto";
import { Sequelize } from "sequelize";
import request from "supertest";
import app from "../../app.js";
import connexionA from "../../config/db.js";
import { dansEtablissement, etablissementParDefaut } from "../../contexte/etablissement.js";
import { enregistrerEtablissement, oublierEtablissements } from "../../middleware/etablissementMiddleware.js";
import { migrateurPour } from "../../migrations/migrator.js";
import {
    Affectation, AnneeUniversitaire, AppelSeance, Appartenir, Campus, Creneau, DemandeReport, EnvoiEdt, HistoriqueAffectation,
    JournalSecurite, Notification, UsageIaQuiz,
} from "../../models/index.js";
import { definirClientIa } from "../../services/ia/client.js";
import { remplacerRoles } from "../../services/habilitations/attribution.js";
import { decalerJour, jourDeLEcole } from "./helpers/calendrierEssai.js";
import { creerEtablissement } from "./helpers/fabriqueEtablissement.js";
import { closeDatabase, createPlanningFixture, createUser, loginAs, PASSWORD, resetDatabase } from "./helpers/testApp.js";

jest.setTimeout(240000);
const BASE_B = "planner_assistant_b_test";
const HOTE_A = "assistant-a.planner.test";
const HOTE_B = "assistant-b.planner.test";
const ID_SEANCE = 987654; // identifiant voyant : il ne doit jamais partir chez le fournisseur
const VARIABLES = ["ASSISTANT_PLANIFICATION_ACTIF", "IA_CLE", "IA_MODELE", "IA_URL"];
const envois = [];
let reponse;
let admin, prof, planificateur, client, f, jeudi, semaine, connexionB, serveur;

const poster = (c, chemin, corps) => c.send("post", `/api/assistant-planification/${chemin}`, corps);
const corps = (demande, seances = [ID_SEANCE]) => ({ demande, contexte: { seances, semaine } });
/** Aperçu puis message avec son empreinte ; rend la réponse du message, qui doit être un 200. */
const envoyer = async (c, demande, seances) => {
    const { body } = await poster(c, "apercu", corps(demande, seances)).expect(200);
    return poster(c, "message", { ...corps(demande, seances), empreinte: body.empreinte }).expect(200);
};
const seance = (donnees) => Affectation.create({ statut: "planifie", id_cours: f.cours.id_cours, id_groupe: f.groupe.id_groupe,
    id_user_enseignant: prof.id_user, id_salle: f.salle.id_salle, id_creneau: f.creneau.id_creneau, id_user_admin: admin.id_user,
    date_seance: f.affectation.date_seance, ...donnees });
const comptes = async () => Promise.all([Affectation, HistoriqueAffectation, Notification, EnvoiEdt].map((m) => m.count()));

beforeAll(async () => {
    await resetDatabase();
    Object.assign(process.env, { ASSISTANT_PLANIFICATION_ACTIF: "oui", IA_CLE: "cle-fictive", IA_MODELE: "modele-fictif",
        IA_URL: "http://fournisseur.invalid" });
    definirClientIa(async (e) => {
        envois.push(e);
        return { texte: JSON.stringify(reponse), tronque: false, jetons: { entree: 50, sortie: 20 } };
    });
    admin = await createUser("admin");
    prof = await createUser("enseignant", { nom: "Valmontier", prenom: "Odile" });
    planificateur = await createUser("enseignant");
    await remplacerRoles(admin, planificateur.id_user, { roles: ["resp_planification"], portees: [{ role: "resp_planification", type: "ecole" }] });
    client = await loginAs(planificateur);
    f = await createPlanningFixture({ admin, enseignant: prof });
    const eleve = await createUser("etudiant", { nom: "Belkacemi", prenom: "Yanis" });
    await Appartenir.create({ id_user_etudiant: eleve.id_user, id_groupe: f.groupe.id_groupe });
    const jour = jourDeLEcole();
    await AnneeUniversitaire.create({ libelle: "Année de l'assistant", date_debut: decalerJour(jour, -60), date_fin: decalerJour(jour, 300) });
    await seance({ id_affectation: ID_SEANCE });
    const lundi = f.affectation.date_seance;
    jeudi = decalerJour(lundi, 3);
    semaine = { lundi, dimanche: decalerJour(lundi, 6) };
    await Creneau.create({ jour_semaine: "jeudi", heure_debut: "14:00:00", heure_fin: "15:45:00", duree_minutes: 105 });
});

beforeEach(() => {
    envois.length = 0;
    reponse = { intentions: [{ type: "deplacer_seance", seance: "SEA-1", date: jeudi, periode: "apres_midi" }] };
});

afterAll(async () => {
    definirClientIa(null);
    for (const v of VARIABLES) delete process.env[v];
    oublierEtablissements();
    if (serveur) await new Promise((fin) => serveur.close(fin));
    if (connexionB) {
        await connexionB.close();
        await connexionA.query("DROP DATABASE IF EXISTS " + BASE_B);
    }
    await closeDatabase();
});

test("planning.ecrire est exigé, l'interrupteur éteint refuse tout, le corps est contrôlé", async () => {
    await poster(await loginAs(prof), "apercu", corps("Mets-la jeudi")).expect(403)
        .expect(({ body }) => expect(body.code).toBe("DROIT_REQUIS"));
    process.env.ASSISTANT_PLANIFICATION_ACTIF = "non";
    try {
        await poster(client, "apercu", corps("Mets-la jeudi")).expect(403)
            .expect(({ body }) => expect(body.code).toBe("ASSISTANT_NON_ACTIVE"));
    } finally {
        process.env.ASSISTANT_PLANIFICATION_ACTIF = "oui";
    }
    await poster(client, "apercu", corps("Mets-la jeudi", [1, 2, 3, 4, 5, 6])).expect(400)
        .expect(({ body }) => expect(body.champ).toBe("contexte.seances"));
    await poster(client, "message", corps("Mets-la jeudi")).expect(400)
        .expect(({ body }) => expect(body.champ).toBe("empreinte"));
    expect(envois).toHaveLength(0);
});

test("une séance hors de la portée du compte rend toute la demande introuvable, sans rien envoyer", async () => {
    const autre = await createPlanningFixture({ admin, enseignant: await createUser("enseignant") });
    const compte = await createUser("enseignant");
    await remplacerRoles(admin, compte.id_user, { roles: ["resp_planification"],
        portees: [{ role: "resp_planification", type: "filiere", id_filiere: f.groupe.id_filiere }] });
    const limite = await loginAs(compte);
    await poster(limite, "apercu", corps("Mets-la jeudi")).expect(200);
    await poster(limite, "apercu", corps("Mets-les jeudi", [ID_SEANCE, autre.affectation.id_affectation])).expect(404);
    await poster(limite, "apercu", corps("Mets-la jeudi", [2147483000])).expect(404);
    expect(envois).toHaveLength(0);
});

test("chaque garde est dite par son repère : statut, passée, appel commencé, report en cours", async () => {
    const annulee = await seance({ statut: "annule" });
    const passee = await seance({ date_seance: jourDeLEcole() });
    const appel = await seance({});
    await AppelSeance.create({ id_affectation: appel.id_affectation, secret: crypto.randomBytes(32).toString("base64url"), ouvert_le: new Date() });
    const report = await seance({});
    await DemandeReport.create({ motif: "Colloque", nouvelle_date: jeudi, id_user_enseignant: prof.id_user, statut_demande: "en_attente",
        id_affectation: report.id_affectation });
    const ids = [annulee, passee, appel, report].map((s) => s.id_affectation);
    const { body } = await poster(client, "apercu", corps("Mets-les jeudi", [ID_SEANCE, ...ids])).expect(200);
    expect(body.gardes).toEqual([
        { seance: "SEA-2", garde: "statut" }, { seance: "SEA-3", garde: "passee_ou_du_jour" },
        { seance: "SEA-4", garde: "appel_commence" }, { seance: "SEA-5", garde: "report_en_cours" },
    ]);
    reponse = { intentions: [{ type: "deplacer_seance", seance: "SEA-4", date: jeudi }] };
    const r = await envoyer(client, "Mets-les jeudi", [ID_SEANCE, ...ids]);
    expect(r.body.ecartees).toEqual([{ pour: "deplacer_seance:SEA-4", raisons: [{ code: "appel_commence", nombre: 1 }] }]);
    expect(r.body.propositions).toEqual([]);
});

test("un étudiant cité bloque l'envoi ; ce qui part ne porte ni nom ni identifiant", async () => {
    await poster(client, "apercu", corps("Yanis Belkacemi ne peut pas venir, mets-la jeudi")).expect(422)
        .expect(({ body }) => expect(body.code).toBe("envoi_bloque"));
    expect(envois).toHaveLength(0);
    await envoyer(client, "Mme Valmontier préfère jeudi après-midi");
    expect(envois).toHaveLength(1);
    const parti = `${envois[0].systeme}\n${envois[0].utilisateur}`;
    expect(parti).toContain("ENS-1");
    expect(parti).toContain("SEA-1");
    for (const interdit of ["Valmontier", "Odile", "Belkacemi", "Yanis", String(ID_SEANCE), f.salle.nom_salle, f.groupe.nom_groupe,
        f.cours.code_cours, prof.email, planificateur.email]) {
        expect(parti).not.toContain(interdit);
    }
});

test("le tour n'écrit que l'usage et le journal ; la proposition s'applique par le lot, puis 409 si on la rejoue", async () => {
    const avant = await comptes();
    const usages = await UsageIaQuiz.count({ where: { nature: "assistant" } });
    const journal = await JournalSecurite.count({ where: { evenement: "assistant_envoi_ia" } });
    const majAvant = (await Affectation.findByPk(ID_SEANCE)).updatedAt.toISOString();
    const { body } = await envoyer(client, "Mets-la jeudi après-midi");
    expect(await comptes()).toEqual(avant);
    expect((await Affectation.findByPk(ID_SEANCE)).updatedAt.toISOString()).toBe(majAvant);
    expect(await UsageIaQuiz.count({ where: { nature: "assistant" } })).toBe(usages + 1);
    expect(await JournalSecurite.count({ where: { evenement: "assistant_envoi_ia" } })).toBe(journal + 1);
    expect(body.reperes["SEA-1"]).toEqual({ type: "seance", id: ID_SEANCE });
    const [proposition] = body.propositions;
    expect(proposition).toMatchObject({ objet: "seance", type: "deplacer", origine: "assistant", seance: { id: ID_SEANCE, avant: { maj: majAvant } },
        apres: { date_seance: jeudi } });
    // L'identifiant de la carte est donné par le lot du navigateur (carteDepuisPose), comme pour un geste à la main
    const carte = { ...proposition, id: "carte-assistant-1" };
    const lot = await client.send("post", "/api/studio-planification/lots", { cartes: [carte] }).expect(200);
    const deplacee = await Affectation.findByPk(ID_SEANCE);
    expect([deplacee.date_seance, deplacee.id_creneau]).toEqual([jeudi, proposition.apres.id_creneau]);
    expect(await HistoriqueAffectation.count({ where: { commentaire: `studio:lot-${lot.body.lot}` } })).toBe(1);
    await client.send("post", "/api/studio-planification/lots", { cartes: [carte] }).expect(409)
        .expect(({ body: refus }) => expect(refus.code).toBe("version_changee"));
});

test("deux écoles : une séance de l'école A est introuvable depuis l'école B, et un jeton de B ne vaut rien chez A", async () => {
    await connexionA.query("DROP DATABASE IF EXISTS " + BASE_B);
    await connexionA.query("CREATE DATABASE " + BASE_B);
    const { username, password } = connexionA.config;
    connexionB = new Sequelize(BASE_B, username, password, { ...connexionA.options, logging: false });
    await migrateurPour(connexionB).up();
    const ecoleB = creerEtablissement("assistant-b", connexionB);
    const compteB = await dansEtablissement(ecoleB, async () => {
        await Campus.create({ code: "N", nom: "Campus Nord" });
        const adminB = await createUser("admin");
        const c = await createUser("enseignant");
        await remplacerRoles(adminB, c.id_user, { roles: ["resp_planification"], portees: [{ role: "resp_planification", type: "ecole" }] });
        return c;
    });
    enregistrerEtablissement(HOTE_A, etablissementParDefaut());
    enregistrerEtablissement(HOTE_B, ecoleB);
    serveur = app.listen(0);
    const { body } = await request(serveur).post("/api/auth/login").set("Host", HOTE_B).set("X-Client", "mobile")
        .send({ email: compteB.email, password: PASSWORD }).expect(200);
    const chez = (hote) => request(serveur).post("/api/assistant-planification/apercu").set("Host", hote)
        .set("Authorization", `Bearer ${body.access_token}`).send(corps("Mets-la jeudi"));
    await chez(HOTE_B).expect(404);
    await chez(HOTE_A).expect(401);
    expect(envois).toHaveLength(0);
});
