// ADM-01, lot b (plan, § 4.6 et § 7) : l'API d'attribution des rôles. Un administrateur système
// seul lit et remplace les rôles d'un compte, jamais les siens ; les refus portent leur code
// (role_seul, intervenant_enseignant, portee_requise, date_fin_requise) ; chaque écriture passe au
// journal ; la compatibilité Users.role et les responsables de filière restent tenus à jour.
import { Filiere, JournalSecurite, ResponsableFiliere, Users } from "../../../models/index.js";
import { remplacerRoles } from "../../../services/habilitations/attribution.js";
import { closeDatabase, createUser, loginAs, resetDatabase } from "../helpers/testApp.js";

let admin;
let filiere;

beforeAll(async () => {
    await resetDatabase();
    admin = await createUser("admin");
    filiere = await Filiere.create({ code_filiere: "RB1", nom_filiere: "Rôles un", cycle: "licence" });
});

afterAll(async () => {
    await closeDatabase();
});

const connecte = async (user) => loginAs(user);

test("l'administrateur système lit les rôles, les portées et les règles de cumul d'un compte", async () => {
    const client = await connecte(admin);
    const cible = await createUser("enseignant");
    const res = await client.get(`/api/users/${cible.id_user}/roles`);
    expect(res.status).toBe(200);
    expect(res.body.roles).toEqual(["enseignant"]);
    expect(res.body.portees).toEqual([]);
    expect(res.body.compatibilite).toBe("enseignant");
    // Le catalogue porte les règles : le site ne les réécrit pas (RI-34)
    const codes = res.body.catalogue.map((r) => r.code);
    expect(codes).not.toContain("parent");
    expect(res.body.catalogue.find((r) => r.code === "observateur")).toMatchObject({ aPortee: true, seul: true, dateFin: true });
    expect(res.body.catalogue.find((r) => r.code === "resp_pedagogique")).toMatchObject({ aPortee: true, seul: false });
});

test("hors administrateur système : 403 à la lecture comme à l'écriture", async () => {
    const direction = await createUser("enseignant");
    await remplacerRoles(admin, direction.id_user, { roles: ["direction"] });
    const cible = await createUser("enseignant");
    const client = await connecte(direction);
    expect((await client.get(`/api/users/${cible.id_user}/roles`)).status).toBe(403);
    expect((await client.send("put", `/api/users/${cible.id_user}/roles`, { roles: ["direction"] })).status).toBe(403);
});

test("jamais ses propres rôles : 403 soi_meme, et le compte inconnu est 404", async () => {
    const client = await connecte(admin);
    const propre = await client.send("put", `/api/users/${admin.id_user}/roles`, { roles: ["direction"] });
    expect(propre.status).toBe(403);
    expect(propre.body.code).toBe("soi_meme");
    expect((await client.get("/api/users/999999/roles")).status).toBe(404);
});

test("les cumuls refusés portent leur code (§ 4.1)", async () => {
    const client = await connecte(admin);
    const cible = await createUser("enseignant");
    const essai = (corps) => client.send("put", `/api/users/${cible.id_user}/roles`, corps);
    const etudiant = await essai({ roles: ["etudiant", "enseignant"] });
    expect([etudiant.status, etudiant.body.code]).toEqual([409, "role_seul"]);
    const intervenant = await essai({ roles: ["enseignant", "intervenant"] });
    expect([intervenant.status, intervenant.body.code]).toEqual([409, "intervenant_enseignant"]);
    const sansPortee = await essai({ roles: ["resp_pedagogique"] });
    expect([sansPortee.status, sansPortee.body.code]).toEqual([400, "portee_requise"]);
    const sansFin = await essai({ roles: ["observateur"], portees: [{ role: "observateur", type: "ecole" }] });
    expect([sansFin.status, sansFin.body.code]).toEqual([400, "date_fin_requise"]);
    // Date absurde : refusée avant toute écriture, jamais une erreur de base (500)
    const finAbsurde = await essai({ roles: ["observateur"], portees: [{ role: "observateur", type: "ecole" }], fin_le: "99999-12-31" });
    expect([finAbsurde.status, finAbsurde.body.code]).toEqual([400, "date_fin_invalide"]);
    const filiereInconnue = await essai({ roles: ["enseignant"], portees: [{ role: "enseignant", type: "filiere", id_filiere: 999999 }] });
    expect([filiereInconnue.status, filiereInconnue.body.code]).toEqual([400, "portee_invalide"]);
});

test("une liste qui n'en est pas une est refusée en 400, jamais une panne", async () => {
    const client = await connecte(admin);
    const cible = await createUser("enseignant");
    const rolesTexte = await client.send("put", `/api/users/${cible.id_user}/roles`, { roles: "direction" });
    expect([rolesTexte.status, rolesTexte.body.code]).toEqual([400, "roles_invalides"]);
    const porteesTexte = await client.send("put", `/api/users/${cible.id_user}/roles`, { roles: ["enseignant"], portees: "ecole" });
    expect([porteesTexte.status, porteesTexte.body.code]).toEqual([400, "portees_invalides"]);
    // Un élément nul n'est pas une portée : refusé en 400, jamais déstructuré à vide
    const porteeNulle = await client.send("put", `/api/users/${cible.id_user}/roles`, { roles: ["enseignant"], portees: [null] });
    expect([porteeNulle.status, porteeNulle.body.code]).toEqual([400, "portee_invalide"]);
    // Le niveau est stocké en VARCHAR(255) : au-delà, refus en 400 plutôt qu'une erreur de base
    const niveauLong = await client.send("put", `/api/users/${cible.id_user}/roles`, {
        roles: ["resp_pedagogique"],
        portees: [{ role: "resp_pedagogique", type: "filiere_niveau", id_filiere: filiere.id_filiere, niveau: "N".repeat(256) }],
    });
    expect([niveauLong.status, niveauLong.body.code]).toEqual([400, "portee_invalide"]);
});

test("un rôle à portée s'écrit avec sa portée, au journal et dans les responsables de filière", async () => {
    const client = await connecte(admin);
    const cible = await createUser("enseignant");
    const res = await client.send("put", `/api/users/${cible.id_user}/roles`, {
        roles: ["enseignant", "resp_pedagogique"],
        portees: [{ role: "resp_pedagogique", type: "filiere", id_filiere: filiere.id_filiere }],
    });
    expect(res.status).toBe(200);
    expect(res.body.roles.sort()).toEqual(["enseignant", "resp_pedagogique"]);
    expect(res.body.portees).toEqual([{ role: "resp_pedagogique", type: "filiere", id_filiere: filiere.id_filiere, niveau: null, cycle: null }]);
    expect(res.body.fin_le).toBeNull();
    // Relecture indépendante : les deux images d'avant restent d'accord
    expect((await ResponsableFiliere.count({ where: { id_user: cible.id_user, id_filiere: filiere.id_filiere } }))).toBe(1);
    const evenements = await JournalSecurite.findAll({ where: { id_user: cible.id_user } });
    const noms = evenements.map((e) => e.evenement);
    expect(noms).toContain("role_attribue");
    expect(noms).toContain("portee_modifiee");
    expect(evenements.every((e) => e.id_acteur === admin.id_user)).toBe(true);
    // Le retrait repasse par le même chemin et retire le rôle du journal
    const retrait = await client.send("put", `/api/users/${cible.id_user}/roles`, { roles: ["enseignant"] });
    expect(retrait.status).toBe(200);
    expect(retrait.body.roles).toEqual(["enseignant"]);
    expect((await ResponsableFiliere.count({ where: { id_user: cible.id_user } }))).toBe(0);
    const apres = await JournalSecurite.findAll({ where: { id_user: cible.id_user, evenement: "role_retire" } });
    expect(apres.map((e) => e.details.role)).toEqual(["resp_pedagogique"]);
});

test("seule la portée du rôle 4 se nomme responsable de filière, pas celle du rôle 9", async () => {
    const client = await connecte(admin);
    const cible = await createUser("enseignant");
    const res = await client.send("put", `/api/users/${cible.id_user}/roles`, {
        roles: ["enseignant", "resp_planification"],
        portees: [{ role: "resp_planification", type: "filiere", id_filiere: filiere.id_filiere }],
    });
    expect(res.status).toBe(200);
    expect(res.body.portees).toEqual([{ role: "resp_planification", type: "filiere", id_filiere: filiere.id_filiere, niveau: null, cycle: null }]);
    // La portée vit dans PorteeRole ; ResponsablesFilieres ne reçoit que le rôle 4
    expect(await ResponsableFiliere.count({ where: { id_user: cible.id_user } })).toBe(0);
});

test("l'observateur porte une date de fin et devient « personnel » (§ 4.6, V2)", async () => {
    const client = await connecte(admin);
    const cible = await createUser("enseignant");
    const fin = "2030-06-30";
    const res = await client.send("put", `/api/users/${cible.id_user}/roles`, {
        roles: ["observateur"],
        portees: [{ role: "observateur", type: "filiere", id_filiere: filiere.id_filiere }],
        fin_le: fin,
    });
    expect(res.status).toBe(200);
    expect(res.body.compatibilite).toBe("personnel");
    expect(String(res.body.fin_le)).toContain("2030-06-30");
    expect((await Users.findByPk(cible.id_user)).role).toBe("personnel");
});

test("le dernier administrateur système actif ne se retire pas (409 dernier_admin_systeme)", async () => {
    // Défense en profondeur : par l'API, l'acteur est toujours un administrateur système actif, donc
    // un autre reste. Le service refuse même si l'acteur ne compte plus (compte désactivé).
    const acteur = await createUser("admin");
    const cible = await createUser("admin");
    await acteur.update({ actif: false });
    await admin.update({ actif: false });
    await expect(remplacerRoles(acteur, cible.id_user, { roles: ["direction"] })).rejects.toMatchObject({
        status: 409,
        code: "dernier_admin_systeme",
    });
});
