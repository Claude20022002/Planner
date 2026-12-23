// EDT-09 E2, pas 1 : GET /api/studio-planification/semaine. Droit `planning.lire` (403 sinon), paramètres
// (400), entité introuvable ou hors portée (404, même réponse), portée d'un compte limité à une filière
// (décision du chef du 23 déc. : groupe de sa portée, enseignant qui y a une séance cette semaine, toute
// salle), et aucune coordonnée dans la réponse : le jeu n'a que des identifiants, les libellés que des noms.
import { Affectation, Filiere, Groupe } from "../../models/index.js";
import { remplacerRoles } from "../../services/habilitations/attribution.js";
import { anonymous, closeDatabase, createPlanningFixture, createUser, loginAs, resetDatabase } from "./helpers/testApp.js";

let admin;
let fixture;
let enseignant;
let enseignantAilleurs;
let groupeAilleurs;
let semaine;
const clients = {};

const avecRole = async (role, portees) => {
    const compte = await createUser("enseignant");
    await remplacerRoles(admin, compte.id_user, { roles: [role], portees: portees.map((p) => ({ role, ...p })) });
    return loginAs(compte);
};
const url = (vue, id, date = semaine) => `/api/studio-planification/semaine?vue=${vue}&id=${id}&semaine=${date}`;

beforeAll(async () => {
    await resetDatabase();
    admin = await createUser("admin");
    enseignant = await createUser("enseignant");
    enseignantAilleurs = await createUser("enseignant");
    fixture = await createPlanningFixture({ admin, enseignant });
    semaine = fixture.affectation.date_seance;
    // Une seconde filière, avec sa séance par un autre enseignant, le même jour, dans une autre heure
    const autre = await Filiere.create({ code_filiere: "AUT1", nom_filiere: "Filière fictive" });
    groupeAilleurs = await Groupe.create({
        nom_groupe: "AUT-1A", niveau: "1A", effectif: 20, annee_scolaire: fixture.groupe.annee_scolaire, id_filiere: autre.id_filiere,
    });
    await Affectation.create({
        date_seance: semaine, statut: "planifie", id_cours: fixture.cours.id_cours, id_groupe: groupeAilleurs.id_groupe,
        id_user_enseignant: enseignantAilleurs.id_user, id_salle: fixture.salle.id_salle, id_creneau: fixture.creneau.id_creneau, id_user_admin: admin.id_user,
    });
    clients.planificateur = await avecRole("resp_planification", [{ type: "ecole" }]);
    clients.responsable = await avecRole("resp_pedagogique", [{ type: "filiere", id_filiere: fixture.filiere.id_filiere }]);
    clients.enseignant = await loginAs(enseignant);
});

afterAll(closeDatabase);

test("sans connexion : 401", async () => {
    expect((await anonymous().get(url("groupe", fixture.groupe.id_groupe))).status).toBe(401);
});

test("sans planning.lire : 403", async () => {
    const reponse = await clients.enseignant.get(url("groupe", fixture.groupe.id_groupe));
    expect(reponse.status).toBe(403);
    expect(reponse.body.code).toBe("DROIT_REQUIS");
});

test("paramètres absents ou faux : 400", async () => {
    for (const chemin of [
        "/api/studio-planification/semaine",
        url("classe", 1),
        url("groupe", "abc"),
        url("groupe", fixture.groupe.id_groupe, "2035-02-30"),
    ]) {
        expect((await clients.planificateur.get(chemin)).status).toBe(400);
    }
});

test("le planificateur à portée école lit la semaine : jeu complet, vue et libellés", async () => {
    const reponse = await clients.planificateur.get(url("groupe", fixture.groupe.id_groupe));
    expect(reponse.status).toBe(200);
    const { vue, jeu, libelles } = reponse.body;
    expect(vue).toEqual({ type: "groupe", id: fixture.groupe.id_groupe });
    expect(jeu.seances.map((s) => s.id_affectation)).toContain(fixture.affectation.id_affectation);
    for (const champ of ["aujourdhui", "salles", "trajets", "maxHeures", "evenements", "plages", "marges", "enseignants", "declarations", "cours"]) {
        expect(jeu).toHaveProperty(champ);
    }
    expect(libelles.groupes[fixture.groupe.id_groupe].nom).toBe(fixture.groupe.nom_groupe);
    expect(libelles.salles[fixture.salle.id_salle].nom).toBe(fixture.salle.nom_salle);
    expect(libelles.enseignants[enseignant.id_user]).toEqual({ prenom: enseignant.prenom, nom: enseignant.nom });
    expect(libelles.cours[fixture.cours.id_cours]).toEqual({ code: fixture.cours.code_cours, nom: fixture.cours.nom_cours });
});

test("aucune coordonnée ni secret dans la réponse", async () => {
    const texte = JSON.stringify((await clients.planificateur.get(url("enseignant", enseignant.id_user))).body);
    expect(texte).not.toContain(enseignant.email);
    for (const champ of ["email", "telephone", "password", "adresse", "raison_indisponibilite", "titre"]) expect(texte).not.toContain(`"${champ}"`);
});

test("une entité qui n'existe pas : 404", async () => {
    for (const vue of ["groupe", "enseignant", "salle"]) {
        expect((await clients.planificateur.get(url(vue, 999999))).status).toBe(404);
    }
});

describe("compte limité à une filière (chef, 23 déc.)", () => {
    test("un groupe de sa filière, oui ; d'une autre, 404", async () => {
        expect((await clients.responsable.get(url("groupe", fixture.groupe.id_groupe))).status).toBe(200);
        const dehors = await clients.responsable.get(url("groupe", groupeAilleurs.id_groupe));
        expect(dehors.status).toBe(404);
        expect(dehors.body).toEqual({ message: "Ressource introuvable", error: "Ressource introuvable" });
    });

    test("un enseignant qui a une séance cette semaine dans sa filière, oui ; un autre, 404", async () => {
        expect((await clients.responsable.get(url("enseignant", enseignant.id_user))).status).toBe(200);
        expect((await clients.responsable.get(url("enseignant", enseignantAilleurs.id_user))).status).toBe(404);
    });

    test("la même personne, une autre semaine sans séance dans sa filière : 404", async () => {
        const plusTard = new Date(new Date(`${semaine}T12:00:00Z`).getTime() + 28 * 86400000).toISOString().slice(0, 10);
        expect((await clients.responsable.get(url("enseignant", enseignant.id_user, plusTard))).status).toBe(404);
    });

    test("toute salle : c'est une ressource de l'école", async () => {
        expect((await clients.responsable.get(url("salle", fixture.salle.id_salle))).status).toBe(200);
    });
});
