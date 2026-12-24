// Rôle : vérifier les droits de lecture du studio sur les deux routes.
import { remplacerRoles } from "../../services/habilitations/attribution.js";
import { decalerJour } from "./helpers/calendrierEssai.js";
import { closeDatabase, createPlanningFixture, createUser, loginAs, resetDatabase } from "./helpers/testApp.js";

const STUDIO = "/api/studio-planification";
let admin, donnees, date;

beforeAll(async () => {
    await resetDatabase();
    admin = await createUser("admin");
    const enseignant = await createUser("enseignant");
    donnees = await createPlanningFixture({ admin, enseignant });
    date = donnees.affectation.date_seance;
});

afterAll(closeDatabase);

const connecter = async (roles, portees = [], fin_le = null) => {
    const compte = await createUser("enseignant");
    await remplacerRoles(admin, compte.id_user, { roles, portees, fin_le });
    return loginAs(compte);
};

const lireStudio = async (client, vue, id) => {
    const semaine = await client.get(`${STUDIO}/semaine`).query({ vue, id, semaine: date });
    const indicateurs = await client.get(`${STUDIO}/indicateurs`).query({ portee: `${vue}:${id}`, debut: date, fin: date });
    return [semaine.status, indicateurs.status];
};

test.each(["intervenant", "vie_scolaire"])("%s reçoit 403 sur les deux lectures", async (role) => {
    const client = await connecter([role]);
    expect(await lireStudio(client, "salle", donnees.salle.id_salle)).toEqual([403, 403]);
});

test("un rôle sans planning.lire ne donne pas accès à l'intervenant", async () => {
    const client = await connecter(["intervenant", "admin_systeme"]);
    expect(await lireStudio(client, "salle", donnees.salle.id_salle)).toEqual([403, 403]);
});

test.each(["resp_planification", "direction", "observateur"])("%s reçoit 200 sur les deux lectures", async (role) => {
    const portees = role === "direction" ? [] : [{ role, type: "ecole" }];
    const fin = role === "observateur" ? decalerJour(new Date().toISOString().slice(0, 10), 30) : null;
    const client = await connecter([role], portees, fin);
    expect(await lireStudio(client, "salle", donnees.salle.id_salle)).toEqual([200, 200]);
});

test("la vie scolaire ne modifie pas la portée du rôle de planification cumulé", async () => {
    const autre = await createPlanningFixture({ admin, enseignant: await createUser("enseignant") });
    const client = await connecter(["vie_scolaire", "resp_planification"], [
        { role: "resp_planification", type: "filiere", id_filiere: donnees.filiere.id_filiere },
    ]);
    expect(await lireStudio(client, "groupe", donnees.groupe.id_groupe)).toEqual([200, 200]);
    expect(await lireStudio(client, "groupe", autre.groupe.id_groupe)).toEqual([404, 404]);
});
