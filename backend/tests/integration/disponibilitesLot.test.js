// Rôle : vérifier sur la base la déclaration de plusieurs créneaux en un envoi : tout ou rien, aucun double, aucune déclaration écrasée (MOB-23).
import { Creneau, Disponibilite, Enseignant } from "../../models/index.js";
import { disponibiliteEnseignant } from "../../services/planning/enseignants.js";
import { closeDatabase, createUser, loginAs, resetDatabase } from "./helpers/testApp.js";

const URL = "/api/disponibilites/lot";
const SEMESTRE = { date_debut: "2027-01-04", date_fin: "2027-06-30" };
let prof;
let collegue;
let ids;
let clients;

const corps = (champs = {}) => ({ id_creneaux: ids, ...SEMESTRE, disponible: true, preference: "neutre", ...champs });
const lignes = (compte = prof) => Disponibilite.findAll({ where: { id_user_enseignant: compte.id_user }, order: [["id_creneau", "ASC"], ["id_disponibilite", "ASC"]] });

beforeAll(async () => {
    await resetDatabase();
    const admin = await createUser("admin");
    prof = await createUser("enseignant");
    collegue = await createUser("enseignant");
    const etudiant = await createUser("etudiant");
    await Enseignant.update({ statut: "vacataire" }, { where: { id_user: prof.id_user } });
    const creneaux = [];
    for (const jour_semaine of ["lundi", "mardi", "mercredi"]) {
        creneaux.push(await Creneau.create({ jour_semaine, heure_debut: "09:00:00", heure_fin: "10:45:00", duree_minutes: 105, rang: 1 }));
    }
    ids = creneaux.map((c) => c.id_creneau);
    clients = { admin: await loginAs(admin), prof: await loginAs(prof), etudiant: await loginAs(etudiant) };
});
beforeEach(() => Disponibilite.destroy({ where: {} }));
afterAll(closeDatabase);

test("trois créneaux d'un coup, puis le même envoi ne crée rien", async () => {
    const premier = await clients.prof.send("post", URL, corps({ preference: "prefere" }));
    expect(premier.status).toBe(201);
    expect(premier.body).toEqual({ creees: 3, deja: 0, contraires: [] });
    const creees = await lignes();
    expect(creees.map((d) => d.id_creneau)).toEqual(ids);
    expect(creees[0]).toMatchObject({ ...SEMESTRE, disponible: true, preference: "prefere" });
    const second = await clients.prof.send("post", URL, corps({ preference: "prefere" }));
    expect(second.status).toBe(200);
    expect(second.body).toEqual({ creees: 0, deja: 3, contraires: [] });
    expect(await lignes()).toHaveLength(3);
});

test("deux envois en même temps, sans aucune déclaration, ne créent pas de double", async () => {
    const reponses = await Promise.all([clients.prof.send("post", URL, corps()), clients.prof.send("post", URL, corps())]);
    expect(reponses.map((r) => r.status).sort()).toEqual([200, 201]);
    expect(await lignes()).toHaveLength(3);
});

test("un créneau inconnu : rien n'est écrit", async () => {
    const res = await clients.prof.send("post", URL, corps({ id_creneaux: [...ids, 2147483647] }));
    expect(res.status).toBe(400);
    expect(await lignes()).toHaveLength(0);
});

test("une déclaration contraire reste telle quelle, les autres créneaux passent", async () => {
    const existante = await Disponibilite.create({ ...SEMESTRE, id_user_enseignant: prof.id_user, id_creneau: ids[0], disponible: false, raison_indisponibilite: "Jury fictif" });
    const res = await clients.prof.send("post", URL, corps());
    expect(res.status).toBe(201);
    expect(res.body).toEqual({ creees: 2, deja: 0, contraires: [ids[0]] });
    const duCreneau = (await lignes()).filter((d) => d.id_creneau === ids[0]);
    expect(duCreneau.map((d) => d.id_disponibilite)).toEqual([existante.id_disponibilite]);
    expect(duCreneau[0]).toMatchObject({ disponible: false, raison_indisponibilite: "Jury fictif" });
});

test("un vacataire absent une semaine, puis disponible au semestre : l'absence reste, le semestre compte", async () => {
    await clients.prof.send("post", URL, corps({ disponible: false, date_debut: "2027-02-01", date_fin: "2027-02-05" }));
    const res = await clients.prof.send("post", URL, corps());
    expect(res.body).toEqual({ creees: 3, deja: 0, contraires: [] });
    const voir = (date) => disponibiliteEnseignant({ idUser: prof.id_user, date, idCreneau: ids[0] });
    expect((await voir("2027-02-08")).disponible).toBe(true);
    expect((await voir("2027-02-01")).disponible).toBe(false);
});

test("un enseignant n'écrit que pour lui ; l'administration nomme l'enseignant ; un étudiant est refusé", async () => {
    await clients.prof.send("post", URL, corps({ id_user_enseignant: collegue.id_user }));
    expect(await lignes(collegue)).toHaveLength(0);
    expect(await lignes()).toHaveLength(3);
    expect((await clients.admin.send("post", URL, corps())).status).toBe(400);
    expect((await clients.admin.send("post", URL, corps({ id_user_enseignant: collegue.id_user }))).status).toBe(201);
    expect(await lignes(collegue)).toHaveLength(3);
    expect((await clients.etudiant.send("post", URL, corps())).status).toBe(403);
});
