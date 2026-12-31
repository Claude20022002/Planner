// Rôle : un étudiant lit les séances publiées et l'occupation d'une salle ; le planning de travail reste au personnel.
import { resetDatabase, closeDatabase, createUser, loginAs, createPlanningFixture } from "./helpers/testApp.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { lignesDuMois } from "../../services/calendrier/envoiEdt.js";
import { Creneau, EnvoiEdt, Salle } from "../../models/index.js";

const REMARQUE = "Remarque interne";
let clients;
let comptes;
let jeu;
let jour;
let mois;

beforeAll(async () => {
    await resetDatabase();
    comptes = { admin: await createUser("admin"), enseignant: await createUser("enseignant"), etudiant: await createUser("etudiant") };
    jeu = await createPlanningFixture(comptes);
    await jeu.affectation.update({ commentaire: REMARQUE });
    // La grille du mois ne montre que les créneaux qui ont un rang
    await jeu.creneau.update({ rang: 1 });
    clients = {};
    for (const [qui, compte] of Object.entries(comptes)) clients[qui] = await loginAs(compte);
    jour = jeu.affectation.date_seance;
    mois = jour.slice(0, 7);
});
afterAll(closeDatabase);
beforeEach(resetRateLimiters);

const routes = () => ({
    seance: `/api/affectations/${jeu.affectation.id_affectation}`,
    "séances du groupe": `/api/affectations/groupe/${jeu.groupe.id_groupe}`,
    "emploi du temps du groupe": `/api/emplois-du-temps/groupe/${jeu.groupe.id_groupe}`,
    "emploi du temps de l'étudiant": `/api/emplois-du-temps/etudiant/${comptes.etudiant.id_user}`,
});
const NOMS = ["seance", "séances du groupe", "emploi du temps du groupe", "emploi du temps de l'étudiant"];
const moi = () => clients.etudiant.get(`/api/emplois-du-temps/moi?du=${jour}&au=${jour}`);
const moisDeLaClasse = () => clients.etudiant.get(`/api/emplois-du-temps/groupe/${jeu.groupe.id_groupe}/mensuel?mois=${mois}`);

const verifierRefus = async (nom) => {
    const reponse = await clients.etudiant.get(routes()[nom]);
    expect(reponse.status).toBe(404);
    expect(Object.keys(reponse.body)).toEqual(["message"]);
};

describe("Mois non publié", () => {
    test.each(NOMS)("%s : 404 pour l'étudiant", verifierRefus);

    test("son emploi du temps est vide", async () => {
        expect((await moi()).body.seances).toEqual([]);
    });

    test.each(NOMS)("%s : l'administration lit toujours", async (nom) => {
        expect((await clients.admin.get(routes()[nom])).status).toBe(200);
    });

    test("l'enseignant lit toujours sa séance", async () => {
        expect((await clients.enseignant.get(routes().seance)).status).toBe(200);
    });
});

describe("Occupation d'une salle", () => {
    const lire = (qui, suite = "") => clients[qui].get(`/api/emplois-du-temps/salle/${jeu.salle.id_salle}${suite}`);

    test("l'étudiant lit les horaires occupés, rien d'autre", async () => {
        const { status, body } = await lire("etudiant", `?date_debut=${jour}&date_fin=${jour}`);
        expect(status).toBe(200);
        expect(Object.keys(body).sort()).toEqual(["occupations", "periode", "salle", "salle_id"]);
        expect(body.occupations).toEqual([{ date_seance: jour, heure_debut: "09:00:00", heure_fin: "10:45:00" }]);
        expect(JSON.stringify(body)).not.toMatch(new RegExp(`${REMARQUE}|${jeu.cours.nom_cours}|${jeu.groupe.nom_groupe}|statut|enseignant`));
    });

    test("une salle libre, et une séance annulée : aucune occupation", async () => {
        const libre = await Salle.create({ nom_salle: "N-LIBRE", type_salle: "Salle de cours", capacite: 20, id_campus: jeu.salle.id_campus });
        expect((await clients.etudiant.get(`/api/emplois-du-temps/salle/${libre.id_salle}`)).body.occupations).toEqual([]);
        await jeu.affectation.update({ statut: "annule" });
        const { body } = await lire("etudiant");
        await jeu.affectation.update({ statut: "planifie" });
        expect(body.occupations).toEqual([]);
    });

    test("l'administration garde le détail", async () => {
        const { status, body } = await lire("admin");
        expect(status).toBe(200);
        expect(body.affectations[0]).toMatchObject({ cours: jeu.cours.nom_cours, groupe: jeu.groupe.nom_groupe });
    });

    test.each([
        "?date_debut=demain",
        "?date_debut=2027-02-30",
        "?date_debut=2027-01-01&date_fin=2027-1-9",
        "?date_debut=2027-01-01&date_debut=2027-01-02",
        "?date_debut[gt]=2027-01-01",
        "?date_debut=",
    ])("dates refusées : %s", async (suite) => {
        expect((await lire("etudiant", suite)).status).toBe(400);
    });

    test.each(["0", "-1", "1abc", "99999999999"])("identifiant refusé : %s", async (id) => {
        expect((await clients.etudiant.get(`/api/emplois-du-temps/salle/${id}`)).status).toBe(400);
    });
});

describe("Mois publié, puis séance modifiée sans nouvelle publication", () => {
    let autreSalle;

    beforeAll(async () => {
        await EnvoiEdt.create({ id_groupe: jeu.groupe.id_groupe, mois, seances: await lignesDuMois(jeu.groupe, mois), envoye_le: new Date(), nb_destinataires: 1 });
        autreSalle = await Salle.create({ nom_salle: "N-TRAVAIL", type_salle: "Salle de cours", capacite: 40, id_campus: jeu.salle.id_campus });
        const autreProf = await createUser("enseignant", { nom: "Remplacant-Travail" });
        // Sans rang : absent de la grille du mois, son horaire n'apparaît que si la séance le porte
        const autreCreneau = await Creneau.create({ jour_semaine: "lundi", heure_debut: "14:10:00", heure_fin: "15:55:00", duree_minutes: 105 });
        await jeu.affectation.update({ id_salle: autreSalle.id_salle, id_user_enseignant: autreProf.id_user, id_creneau: autreCreneau.id_creneau });
    });

    test.each(NOMS)("%s : toujours 404 pour l'étudiant", verifierRefus);

    test.each([["son emploi du temps", moi], ["le mois de sa classe", moisDeLaClasse]])("%s : la version publiée, sans la remarque interne", async (_nom, lire) => {
        const reponse = await lire();
        const texte = JSON.stringify(reponse.body);
        expect(reponse.status).toBe(200);
        expect(texte).toContain(jeu.salle.nom_salle);
        expect(texte).toContain(comptes.enseignant.nom);
        expect(texte).toContain("09:00");
        expect(texte).not.toMatch(new RegExp(`${autreSalle.nom_salle}|Remplacant-Travail|14:10`));
        expect(texte).not.toContain(REMARQUE);
    });
});
