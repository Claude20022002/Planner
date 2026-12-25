// IAG-02, étape 4 (avenant, § 8, 4a) : le report par l'assistant, client d'IA simulé, sur des bases MySQL jetables.
// Deux écoles aux identifiants identiques ; GET /etat, même éteint ; options sur la demande en attente, rien
// d'écrit par le tour ; « Proposer à l'enseignant » par la route du report (409 si la place a été prise) ;
// gardes de la q. 16 ; sans demande, des déplacements du lot (q. 1, réponse A). Données fictives seulement.
import { jest } from "@jest/globals";
import { Sequelize } from "sequelize";
import request from "supertest";
import app from "../../app.js";
import connexionA from "../../config/db.js";
import { dansEtablissement, etablissementParDefaut } from "../../contexte/etablissement.js";
import { enregistrerEtablissement, oublierEtablissements } from "../../middleware/etablissementMiddleware.js";
import { migrateurPour } from "../../migrations/migrator.js";
import {
    Affectation, AnneeUniversitaire, Campus, Creneau, DemandeReport, EnvoiEdt, HistoriqueAffectation, Notification, Salle, UsageIaQuiz,
} from "../../models/index.js";
import { definirClientIa } from "../../services/ia/client.js";
import { remplacerRoles } from "../../services/habilitations/attribution.js";
import { decalerJour, jourDeLEcole } from "./helpers/calendrierEssai.js";
import { creerEtablissement } from "./helpers/fabriqueEtablissement.js";
import { closeDatabase, createUser, createPlanningFixture, loginAs, PASSWORD, resetDatabase } from "./helpers/testApp.js";

jest.setTimeout(240000);
const BASE_B = "planner_assistant_report_b_test";
const HOTE_A = "report-a.planner.test";
const HOTE_B = "report-b.planner.test";
const VARIABLES = ["ASSISTANT_PLANIFICATION_ACTIF", "IA_CLE", "IA_MODELE", "IA_URL"];
const envois = [];
let reponse, a, client, connexionB, ecoleB, serveur;

/** Une école : un planificateur à portée école, une séance du lundi et la demande de son enseignant pour jeudi. */
const monterEcole = async () => {
    const admin = await createUser("admin");
    const prof = await createUser("enseignant");
    const planificateur = await createUser("enseignant");
    await remplacerRoles(admin, planificateur.id_user, { roles: ["resp_planification"], portees: [{ role: "resp_planification", type: "ecole" }] });
    const f = await createPlanningFixture({ admin, enseignant: prof });
    const jour = jourDeLEcole();
    await AnneeUniversitaire.create({ libelle: "Année du report", date_debut: decalerJour(jour, -60), date_fin: decalerJour(jour, 300) });
    const lundi = f.affectation.date_seance;
    const jeudi = decalerJour(lundi, 3);
    const matin = await Creneau.create({ jour_semaine: "jeudi", heure_debut: "09:00:00", heure_fin: "10:45:00", duree_minutes: 105 });
    const soir = await Creneau.create({ jour_semaine: "jeudi", heure_debut: "14:00:00", heure_fin: "15:45:00", duree_minutes: 105 });
    const demande = await DemandeReport.create({ motif: "Colloque fictif", nouvelle_date: jeudi, statut_demande: "en_attente",
        id_user_enseignant: prof.id_user, id_affectation: f.affectation.id_affectation, date_seance_origine: lundi, id_creneau_origine: f.creneau.id_creneau });
    return { admin, prof, planificateur, f, lundi, jeudi, matin, soir, demande };
};

const corps = (demande, seances) => ({ demande, contexte: { seances, semaine: { lundi: a.lundi, dimanche: decalerJour(a.lundi, 6) } } });
const poster = (c, chemin, donnees) => c.send("post", `/api/assistant-planification/${chemin}`, donnees);
const envoyer = async (c, seances, phrase = "Reporte-la") => {
    const { body } = await poster(c, "apercu", corps(phrase, seances)).expect(200);
    return (await poster(c, "message", { ...corps(phrase, seances), empreinte: body.empreinte }).expect(200)).body;
};
const comptes = () => Promise.all([Affectation, HistoriqueAffectation, DemandeReport, Notification, EnvoiEdt].map((m) => m.count()));
const placer = (date, creneau, groupe, salle, enseignant) => Affectation.create({ date_seance: date, statut: "planifie", id_cours: a.f.cours.id_cours,
    id_groupe: groupe, id_user_enseignant: enseignant, id_salle: salle, id_creneau: creneau, id_user_admin: a.admin.id_user });

beforeAll(async () => {
    await resetDatabase({ neuve: true });
    await connexionA.query("DROP DATABASE IF EXISTS " + BASE_B);
    await connexionA.query("CREATE DATABASE " + BASE_B);
    const { username, password } = connexionA.config;
    connexionB = new Sequelize(BASE_B, username, password, { ...connexionA.options, logging: false });
    await migrateurPour(connexionB).up();
    ecoleB = creerEtablissement("report-b", connexionB);
    Object.assign(process.env, { ASSISTANT_PLANIFICATION_ACTIF: "oui", IA_CLE: "cle-fictive", IA_MODELE: "modele-fictif", IA_URL: "http://fournisseur.invalid" });
    definirClientIa(async (e) => {
        envois.push(e);
        return { texte: JSON.stringify(reponse), tronque: false, jetons: { entree: 50, sortie: 20 } };
    });
    // Les deux écoles se remplissent dans le même ordre, depuis une base vide : mêmes identifiants
    for (const ecole of [etablissementParDefaut(), ecoleB]) await dansEtablissement(ecole, () => Campus.create({ code: "N", nom: "Campus Nord" }));
    a = await monterEcole();
    client = await loginAs(a.planificateur);
});

beforeEach(() => {
    envois.length = 0;
    reponse = { intentions: [{ type: "reporter_seance", seance: "SEA-1" }] };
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

test("deux écoles, mêmes identifiants : chacune compare ses options, jamais celles de l'autre", async () => {
    const b = await dansEtablissement(ecoleB, async () => {
        const ecole = await monterEcole();
        // Chez B seulement, le groupe est déjà pris jeudi à 9 h : l'option du matin disparaît
        const salle = await Salle.create({ nom_salle: "N-B1", type_salle: "Salle de cours", capacite: 40, id_campus: ecole.f.salle.id_campus });
        await Affectation.create({ date_seance: ecole.jeudi, statut: "planifie", id_cours: ecole.f.cours.id_cours, id_groupe: ecole.f.groupe.id_groupe,
            id_user_enseignant: ecole.admin.id_user, id_salle: salle.id_salle, id_creneau: ecole.matin.id_creneau, id_user_admin: ecole.admin.id_user });
        return ecole;
    });
    expect([b.f.affectation.id_affectation, b.demande.id_demande, b.matin.id_creneau]).toEqual([a.f.affectation.id_affectation, a.demande.id_demande, a.matin.id_creneau]);
    enregistrerEtablissement(HOTE_A, etablissementParDefaut());
    enregistrerEtablissement(HOTE_B, ecoleB);
    serveur = app.listen(0);
    const creneauxChez = async (hote, compte) => {
        const { body: jeton } = await request(serveur).post("/api/auth/login").set("Host", hote).set("X-Client", "mobile")
            .send({ email: compte.email, password: PASSWORD }).expect(200);
        const appel = (chemin, donnees) => request(serveur).post(`/api/assistant-planification/${chemin}`).set("Host", hote)
            .set("Authorization", `Bearer ${jeton.access_token}`).send(donnees);
        const { body } = await appel("apercu", corps("Reporte-la", [a.f.affectation.id_affectation])).expect(200);
        const r = await appel("message", { ...corps("Reporte-la", [a.f.affectation.id_affectation]), empreinte: body.empreinte }).expect(200);
        return r.body.reports[0].options.map((o) => o.place.id_creneau);
    };
    expect(await creneauxChez(HOTE_A, a.planificateur)).toEqual([a.matin.id_creneau, a.soir.id_creneau]);
    expect(await creneauxChez(HOTE_B, b.planificateur)).toEqual([b.soir.id_creneau]);
});

test("GET /etat : planning.ecrire exigé, répond même éteint, ne consomme rien", async () => {
    await (await loginAs(a.prof)).send("get", "/api/assistant-planification/etat").expect(403);
    const lireEtat = async () => (await client.send("get", "/api/assistant-planification/etat").expect(200)).body;
    const usages = await UsageIaQuiz.count();
    const { restant } = await lireEtat();
    expect(restant).toBeGreaterThan(0);
    process.env.ASSISTANT_PLANIFICATION_ACTIF = "non";
    try {
        expect(await lireEtat()).toEqual({ actif: false, configure: true, restant });
        await poster(client, "apercu", corps("Reporte-la", [a.f.affectation.id_affectation])).expect(403);
        delete process.env.IA_CLE;
        expect(await lireEtat()).toEqual({ actif: false, configure: false, restant });
    } finally {
        Object.assign(process.env, { ASSISTANT_PLANIFICATION_ACTIF: "oui", IA_CLE: "cle-fictive" });
    }
    expect(envois).toHaveLength(0);
    expect(await UsageIaQuiz.count()).toBe(usages); // lire l'état ne consomme rien
    await envoyer(client, [a.f.affectation.id_affectation]);
    expect(await lireEtat()).toEqual({ actif: true, configure: true, restant: restant - 1 });
    expect(await UsageIaQuiz.count()).toBe(usages + 1);
    expect(envois).toHaveLength(1);
});

test("une demande en attente : options comparées, rien d'écrit ; proposée à l'enseignant par la route du report, 409 si la place est prise", async () => {
    const avant = await comptes();
    const body = await envoyer(client, [a.f.affectation.id_affectation]);
    expect(await comptes()).toEqual(avant);
    expect(body.propositions).toEqual([]);
    const [report] = body.reports;
    expect(report).toMatchObject({ pour: "reporter_seance:SEA-1", seance: a.f.affectation.id_affectation, demande: a.demande.id_demande, date_demandee: a.jeudi });
    const [premiere, seconde] = report.options;
    expect(premiere).toMatchObject({ rang: 1, recommandee: true, raison: "meme_jour_meme_heure_meme_salle",
        place: { date: a.jeudi, id_creneau: a.matin.id_creneau, id_salle: a.f.salle.id_salle }, criteres: { places_libres: 15 } });
    expect(premiere.voulu).toBeUndefined();
    expect(JSON.stringify(envois)).not.toContain("Colloque"); // le motif de la demande ne part jamais
    // La place recommandée est prise avant le geste : la route du report refuse, la demande attend toujours
    const autre = await createUser("enseignant");
    const salle = await Salle.create({ nom_salle: "N-A9", type_salle: "Salle de cours", capacite: 40, id_campus: a.f.salle.id_campus });
    await placer(a.jeudi, a.matin.id_creneau, a.f.groupe.id_groupe, salle.id_salle, autre.id_user);
    const proposer = (o) => client.send("patch", `/api/demandes-report/${a.demande.id_demande}/traiter`, { action: "approuver", ...o.place });
    await proposer(premiere).expect(409);
    expect((await DemandeReport.findByPk(a.demande.id_demande)).statut_demande).toBe("en_attente");
    await proposer(seconde).expect(200);
    const proposee = await DemandeReport.findByPk(a.demande.id_demande);
    expect([proposee.statut_demande, proposee.id_creneau_nouveau]).toEqual(["a_confirmer", a.soir.id_creneau]);
    expect((await Affectation.findByPk(a.f.affectation.id_affectation)).date_seance).toBe(a.lundi); // la séance ne bouge qu'à la confirmation
});

test("une demande proposée à l'enseignant, ou mise à « plus tard », donne sa raison sans option (q. 16)", async () => {
    await a.demande.update({ statut_demande: "a_confirmer" });
    const attend = await envoyer(client, [a.f.affectation.id_affectation]);
    expect(attend.reports).toEqual([]);
    expect(attend.ecartees).toEqual([{ pour: "reporter_seance:SEA-1", raisons: [{ code: "report_attend_enseignant", nombre: 1 }] }]);
    await a.demande.update({ statut_demande: "a_reprogrammer" });
    await a.f.affectation.update({ statut: "a_reprogrammer" });
    try {
        const plusTard = await envoyer(client, [a.f.affectation.id_affectation]);
        expect(plusTard.ecartees).toEqual([{ pour: "reporter_seance:SEA-1", raisons: [{ code: "report_plus_tard", nombre: 1 }] }]);
    } finally {
        await a.f.affectation.update({ statut: "planifie" });
    }
});

test("sans demande : les options deviennent des déplacements du lot, et aucune demande n'est créée (q. 1, A)", async () => {
    const apresMidi = await Creneau.create({ jour_semaine: "lundi", heure_debut: "14:00:00", heure_fin: "15:45:00", duree_minutes: 105 });
    const seule = await placer(a.lundi, apresMidi.id_creneau, a.f.autreGroupe.id_groupe, a.f.salle.id_salle, a.prof.id_user);
    reponse = { intentions: [{ type: "reporter_seance", seance: "SEA-1", date: a.jeudi }] };
    const demandes = await DemandeReport.count();
    const body = await envoyer(client, [seule.id_affectation]);
    expect(body.reports).toEqual([]);
    const [carte] = body.propositions;
    expect(carte).toMatchObject({ objet: "seance", type: "deplacer", origine: "assistant", rapport: "deplacement_sans_report", recommandee: true,
        seance: { id: seule.id_affectation }, apres: { date_seance: a.jeudi } });
    await client.send("post", "/api/studio-planification/lots", { cartes: [{ ...carte, id: "carte-report-1" }] }).expect(200);
    expect((await Affectation.findByPk(seule.id_affectation)).date_seance).toBe(a.jeudi);
    expect(await DemandeReport.count()).toBe(demandes);
});
