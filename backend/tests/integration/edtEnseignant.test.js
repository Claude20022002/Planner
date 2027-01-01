import { resetDatabase, closeDatabase, createUser, loginAs } from "./helpers/testApp.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { Affectation, AnneeUniversitaire, Campus, Cours, CoursComposante, Creneau, Enseignement, EnseignementEnseignant, EnseignementGroupe, Evenement, Filiere, Groupe, Periode, Salle } from "../../models/index.js";

/**
 * MOB-02 · emploi du temps de l'enseignant connecté, pour l'application : même forme que celui de
 * l'étudiant, séances annulées comprises, co-enseignement compris, `peut_appeler` par séance.
 */

let enseignant;
let voisin;
let etudiant;
let clients;
let groupes;

const DU = "2027-03-01";
const AU = "2027-03-31";
const lire = (client, periode = `du=${DU}&au=${AU}`) => client.get(`/api/emplois-du-temps/enseignant/moi?${periode}`);

beforeAll(async () => {
    await resetDatabase();
    enseignant = await createUser("enseignant");
    voisin = await createUser("enseignant");
    etudiant = await createUser("etudiant");
    const admin = await createUser("admin");
    clients = { enseignant: await loginAs(enseignant), voisin: await loginAs(voisin), etudiant: await loginAs(etudiant) };

    const campus = await Campus.findOne({ where: { code: "N" } });
    const filiere = await Filiere.create({ code_filiere: "ENS", nom_filiere: "Enseignant" });
    const groupe = await Groupe.create({ nom_groupe: "ENS-1A", niveau: "1ère année", annee: 1, effectif: 24, annee_scolaire: "2026-2027", type_groupe: "td", id_filiere: filiere.id_filiere });
    const second = await Groupe.create({ nom_groupe: "ENS-1B", niveau: "1ère année", annee: 1, effectif: 24, annee_scolaire: "2026-2027", type_groupe: "td", id_filiere: filiere.id_filiere });
    groupes = [groupe.id_groupe, second.id_groupe];
    const salle = await Salle.create({ nom_salle: "N-ENS1", type_salle: "Salle de cours", capacite: 40, id_campus: campus.id_campus });
    const creneau = await Creneau.create({ jour_semaine: "mardi", heure_debut: "09:00", heure_fin: "10:45", duree_minutes: 105, rang: 1 });
    const cours = await Cours.create({ code_cours: "ENS-MAT", nom_cours: "Mathématiques", niveau: "1ère année", volume_horaire: 30, type_cours: "TD", semestre: "S2", id_filiere: filiere.id_filiere });
    const annee = await AnneeUniversitaire.create({ libelle: "2026-2027", date_debut: "2026-09-01", date_fin: "2027-07-31", active: true });
    const periode = await Periode.create({ id_annee: annee.id_annee, code: "S2", date_debut: "2027-02-15", date_fin: "2027-06-30", nb_semaines: 18 });
    const composante = await CoursComposante.create({ id_cours: cours.id_cours, type: "TD", volume_heures: 30, niveau_groupe: "td" });

    // Deux enseignements du même module : un où l'enseignant est co-enseignant, un où il est principal
    const coEnseigne = await Enseignement.create({ id_composante: composante.id_composante, id_periode: periode.id_periode, heures_prevues: 30 });
    const principal = await Enseignement.create({ id_composante: composante.id_composante, id_periode: periode.id_periode, heures_prevues: 30 });
    const tiers = await Enseignement.create({ id_composante: composante.id_composante, id_periode: periode.id_periode, heures_prevues: 30 });
    await EnseignementEnseignant.bulkCreate([
        { id_enseignement: coEnseigne.id_enseignement, id_user: enseignant.id_user, role: "co_enseignant", statut_service: "accepte" },
        { id_enseignement: principal.id_enseignement, id_user: enseignant.id_user, role: "principal", statut_service: "accepte" },
        { id_enseignement: coEnseigne.id_enseignement, id_user: voisin.id_user, role: "principal", statut_service: "accepte" },
        { id_enseignement: tiers.id_enseignement, id_user: voisin.id_user, role: "principal", statut_service: "accepte" },
    ]);

    // L'enseignement partagé réunit les deux groupes ; la séance n'est rattachée qu'au premier
    await EnseignementGroupe.bulkCreate(groupes.map((id_groupe) => ({ id_enseignement: coEnseigne.id_enseignement, id_groupe })));

    const seance = (extra) => ({
        statut: "planifie",
        id_cours: cours.id_cours,
        id_groupe: groupe.id_groupe,
        id_salle: salle.id_salle,
        id_creneau: creneau.id_creneau,
        id_user_admin: admin.id_user,
        date_seance: "2027-03-02",
        ...extra,
    });
    const secondCours = await Cours.create({ code_cours: "ENS-PHY", nom_cours: "Physique", niveau: "1ère année", volume_horaire: 30, type_cours: "TD", semestre: "S2", id_filiere: filiere.id_filiere });
    await Affectation.bulkCreate([
        seance({ id_user_enseignant: enseignant.id_user }), // la sienne
        seance({ id_user_enseignant: enseignant.id_user, date_seance: "2027-03-09", statut: "annule" }), // annulée : visible, marquée
        seance({ id_user_enseignant: voisin.id_user, date_seance: "2027-03-16", id_enseignement: coEnseigne.id_enseignement }), // co-enseignement : oui
        seance({ id_user_enseignant: voisin.id_user, date_seance: "2027-03-23", id_enseignement: tiers.id_enseignement }), // séance d'un autre : non
        // Il est principal de l'enseignement mais un autre fait la séance : visible, appel non
        seance({ id_user_enseignant: voisin.id_user, date_seance: "2027-03-30", id_enseignement: principal.id_enseignement, id_cours: secondCours.id_cours }),
        seance({ id_user_enseignant: enseignant.id_user, date_seance: "2027-04-06" }), // hors période demandée
    ]);

    // Un événement d'établissement sur la période : il entre dans la même réponse que pour l'étudiant
    await Evenement.create({ titre: "Journée portes ouvertes", type_evenement: "autre", portee: "etablissement", date_debut: "2027-03-20", date_fin: "2027-03-20", date_confirmee: true, id_user_createur: admin.id_user });
});
afterAll(closeDatabase);
beforeEach(resetRateLimiters);

describe("GET /api/emplois-du-temps/enseignant/moi", () => {
    test("les séances de l'enseignant, dans la forme de l'étudiant", async () => {
        const reponse = await lire(clients.enseignant);
        expect(reponse.status).toBe(200);
        expect(reponse.body).toMatchObject({ du: DU, au: AU });
        // Les clés que lit l'application (shared/session.js) sont celles de /moi
        expect(Object.keys(reponse.body).sort()).toEqual(["au", "du", "evenements", "examens", "groupes", "seances"]);
        const [premiere] = reponse.body.seances;
        expect(premiere).toMatchObject({ date_seance: "2027-03-02", statut: "planifie", peut_appeler: true });
        expect(premiere.cours).toMatchObject({ code_cours: "ENS-MAT" });
        // Colonne TIME de MySQL : « 09:00:00 », comme dans la réponse de l'étudiant
        expect(premiere.creneau).toMatchObject({ heure_debut: "09:00:00", heure_fin: "10:45:00" });
        expect(premiere.salle).toMatchObject({ nom_salle: "N-ENS1" });
    });

    test("les annulées restent visibles et marquées ; la séance d'un autre enseignant est absente", async () => {
        const { seances } = (await lire(clients.enseignant)).body;
        const annulee = seances.find((s) => s.date_seance === "2027-03-09");
        expect(annulee).toMatchObject({ statut: "annule", peut_appeler: true });
        // Ni la séance du tiers (2027-03-23), ni celle d'avril, hors période
        expect(seances.map((s) => s.date_seance)).not.toContain("2027-03-23");
        expect(seances.map((s) => s.date_seance)).not.toContain("2027-04-06");
    });

    test("le co-enseignement est compris, et l'appel suit la règle du serveur", async () => {
        const { seances } = (await lire(clients.enseignant)).body;
        const co = seances.find((s) => s.date_seance === "2027-03-16");
        expect(co).toMatchObject({ statut: "planifie", peut_appeler: true });
        // Principal de l'enseignement, mais la séance est à un autre : elle se voit, l'appel non
        const remplacee = seances.find((s) => s.date_seance === "2027-03-30");
        expect(remplacee).toMatchObject({ peut_appeler: false });
        expect(seances.map((s) => s.cours.code_cours)).toEqual(expect.arrayContaining(["ENS-MAT", "ENS-PHY"]));
    });

    test("une séance qui réunit deux groupes les donne tous les deux, une seule fois chacun", async () => {
        const { seances } = (await lire(clients.enseignant)).body;
        const reunie = seances.filter((s) => s.date_seance === "2027-03-16");
        expect(reunie).toHaveLength(1);
        expect([...reunie[0].id_groupes].sort((a, b) => a - b)).toEqual([...groupes].sort((a, b) => a - b));
        // Sans enseignement, ou sans groupe réuni : celui de la séance, seul
        expect(seances.find((s) => s.date_seance === "2027-03-02").id_groupes).toEqual([groupes[0]]);
    });

    test("les événements de la période suivent la même lecture que pour l'étudiant", async () => {
        const { evenements } = (await lire(clients.enseignant)).body;
        expect(evenements.map((e) => e.titre)).toContain("Journée portes ouvertes");
    });

    test("un étudiant est refusé", async () => {
        expect((await lire(clients.etudiant)).status).toBe(403);
    });

    test("/moi reste réservé aux étudiants : un enseignant y est refusé", async () => {
        const reponse = await clients.enseignant.get(`/api/emplois-du-temps/moi?du=${DU}&au=${AU}`);
        expect(reponse.status).toBe(403);
    });

    test("une période invalide est refusée comme pour l'étudiant", async () => {
        expect((await lire(clients.enseignant, "du=2027-02-31&au=2027-03-31")).status).toBe(400);
        expect((await lire(clients.enseignant, `du=${AU}&au=${DU}`)).status).toBe(400);
    });

    test("la route « moi » n'est pas lue comme un identifiant d'enseignant", async () => {
        // Déclarée avant /enseignant/:id : elle répond la forme de l'application, jamais un 403 de ressource
        const reponse = await lire(clients.enseignant);
        expect(reponse.status).toBe(200);
        expect(reponse.body.enseignant_id).toBeUndefined();
    });
});
