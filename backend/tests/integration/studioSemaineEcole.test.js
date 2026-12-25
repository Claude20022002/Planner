// EDT-09 P1-0 : GET /api/studio-planification/semaine?vue=ecole, pour le tableau du jour (décision du chef du 25 déc.).
// Toutes les salles, même vides ; les groupes, enseignants (avec leur département) et cours dans la portée du compte ;
// une liste ne contient rien hors portée (ADM-01, § 8.2). Droit `planning.lire` (403 sinon), paramètres (400), aucune
// coordonnée dans la réponse.
import { Affectation, Filiere, Groupe, Salle } from "../../models/index.js";
import { remplacerRoles } from "../../services/habilitations/attribution.js";
import { anonymous, closeDatabase, createPlanningFixture, createUser, loginAs, resetDatabase } from "./helpers/testApp.js";

let admin;
let fixture;
let enseignant;
let enseignantAilleurs;
let groupeAilleurs;
let salleVide;
let semaine;
const clients = {};

const avecRole = async (role, portees) => {
    const compte = await createUser("enseignant");
    await remplacerRoles(admin, compte.id_user, { roles: [role], portees: portees.map((p) => ({ role, ...p })) });
    return loginAs(compte);
};
const url = (date = semaine) => `/api/studio-planification/semaine?vue=ecole&semaine=${date}`;

beforeAll(async () => {
    await resetDatabase();
    admin = await createUser("admin");
    enseignant = await createUser("enseignant");
    enseignantAilleurs = await createUser("enseignant");
    fixture = await createPlanningFixture({ admin, enseignant });
    semaine = fixture.affectation.date_seance;
    const autre = await Filiere.create({ code_filiere: "AUT2", nom_filiere: "Filière fictive" });
    groupeAilleurs = await Groupe.create({
        nom_groupe: "AUT-2A", niveau: "1A", effectif: 20, annee_scolaire: fixture.groupe.annee_scolaire, id_filiere: autre.id_filiere,
    });
    await Affectation.create({
        date_seance: semaine, statut: "planifie", id_cours: fixture.cours.id_cours, id_groupe: groupeAilleurs.id_groupe,
        id_user_enseignant: enseignantAilleurs.id_user, id_salle: fixture.salle.id_salle, id_creneau: fixture.creneau.id_creneau, id_user_admin: admin.id_user,
    });
    salleVide = await Salle.create({ nom_salle: "S-VIDE", type_salle: "Salle de cours", capacite: 30, id_campus: fixture.salle.id_campus });
    clients.planificateur = await avecRole("resp_planification", [{ type: "ecole" }]);
    clients.responsable = await avecRole("resp_pedagogique", [{ type: "filiere", id_filiere: fixture.filiere.id_filiere }]);
    clients.enseignant = await loginAs(enseignant);
});

afterAll(closeDatabase);

test("sans connexion : 401 ; sans planning.lire : 403", async () => {
    expect((await anonymous().get(url())).status).toBe(401);
    const reponse = await clients.enseignant.get(url());
    expect(reponse.status).toBe(403);
    expect(reponse.body.code).toBe("DROIT_REQUIS");
});

test("vue ecole avec un identifiant, ou sans date valide : 400", async () => {
    for (const chemin of [`${url()}&id=1`, url("2035-02-30"), "/api/studio-planification/semaine?vue=ecole"]) {
        const reponse = await clients.planificateur.get(chemin);
        expect(reponse.status).toBe(400);
        expect(reponse.body.code).toBe("VUE_INVALIDE");
    }
});

test("portée école : le jeu complet, toutes les salles même vides, les enseignants avec leur département", async () => {
    const reponse = await clients.planificateur.get(url());
    expect(reponse.status).toBe(200);
    const { vue, jeu, libelles } = reponse.body;
    expect(vue).toEqual({ type: "ecole", id: null });
    expect(jeu.seances.map((s) => s.id_affectation)).toContain(fixture.affectation.id_affectation);
    expect(libelles.salles[salleVide.id_salle]).toEqual({ nom: "S-VIDE", id_campus: fixture.salle.id_campus ?? null });
    expect(libelles.salles[fixture.salle.id_salle].nom).toBe(fixture.salle.nom_salle);
    expect(libelles.groupes[groupeAilleurs.id_groupe].nom).toBe("AUT-2A");
    expect(libelles.enseignants[enseignant.id_user]).toEqual({ prenom: enseignant.prenom, nom: enseignant.nom, departement: "Informatique" });
    expect(libelles.enseignants[enseignantAilleurs.id_user]).toBeDefined();
});

test("compte limité à une filière : toutes les salles, mais rien d'une autre filière", async () => {
    const reponse = await clients.responsable.get(url());
    expect(reponse.status).toBe(200);
    const { libelles } = reponse.body;
    expect(libelles.salles[salleVide.id_salle]).toBeDefined();
    expect(libelles.groupes[fixture.groupe.id_groupe]).toBeDefined();
    expect(libelles.groupes[groupeAilleurs.id_groupe]).toBeUndefined();
    expect(libelles.enseignants[enseignant.id_user]).toBeDefined();
    expect(libelles.enseignants[enseignantAilleurs.id_user]).toBeUndefined();
});

test("aucune coordonnée ni secret dans la réponse", async () => {
    const texte = JSON.stringify((await clients.planificateur.get(url())).body);
    expect(texte).not.toContain(enseignant.email);
    for (const champ of ["email", "telephone", "password", "adresse", "raison_indisponibilite", "titre"]) expect(texte).not.toContain(`"${champ}"`);
});
