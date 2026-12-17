// ADM-01, lot b (relecture du 12 déc.) : les imports d'enseignants et d'étudiants ne changent plus
// le rôle d'un compte géré. La ligne est refusée avec son motif, sans rien écrire pour ce compte ;
// rôle, rôles attribués et portées restent intacts, et les autres lignes du fichier passent.
import { Enseignant, Etudiant, PorteeRole, RoleCompte, Users } from "../../../models/index.js";
import { remplacerRoles } from "../../../services/habilitations/attribution.js";
import { closeDatabase, createUser, loginAs, resetDatabase } from "../helpers/testApp.js";

const roles = async (idUser) => (await RoleCompte.findAll({ where: { id_user: idUser } })).map((r) => r.role).sort();
const portees = async (idUser) => (await PorteeRole.findAll({ where: { id_user: idUser } })).map((p) => [p.role, p.type]).sort();

let admin;
let client;

beforeEach(async () => {
    await resetDatabase();
    admin = await createUser("admin");
    client = await loginAs(admin);
});

afterAll(async () => {
    await closeDatabase();
});

// Deux comptes gérés : un « personnel » (direction et portée de planification à l'école) et un
// administrateur système (l'import ne doit pas lui retirer « admin »).
const comptesGeres = async () => {
    const personnel = await createUser("personnel");
    await remplacerRoles(admin, personnel.id_user, {
        roles: ["direction", "resp_planification"],
        portees: [{ role: "resp_planification", type: "ecole" }],
    });
    const adminSysteme = await createUser("personnel");
    await remplacerRoles(admin, adminSysteme.id_user, { roles: ["admin_systeme"] });
    return { personnel, adminSysteme };
};

const verifierIntacts = async (compte, roleAttendu, fiche) => {
    expect((await Users.findByPk(compte.id_user)).role).toBe(roleAttendu);
    expect(await roles(compte.id_user)).toEqual(compte.rolesAttendus);
    expect(await portees(compte.id_user)).toEqual(compte.porteesAttendues);
    expect(await fiche.findByPk(compte.id_user)).toBeNull();
};

describe("Imports : un compte géré n'est jamais reclassé par un fichier", () => {
    test("import d'enseignants : les comptes gérés sont refusés, la ligne nouvelle passe", async () => {
        const { personnel, adminSysteme } = await comptesGeres();
        Object.assign(personnel, { rolesAttendus: ["direction", "resp_planification"], porteesAttendues: [["resp_planification", "ecole"]] });
        Object.assign(adminSysteme, { rolesAttendus: ["admin_systeme"], porteesAttendues: [] });
        const emailValide = "nouvel.enseignant@hestim.test";
        const ligne = (email) => ({ email, nom: "Martin", prenom: "Alice", specialite: "Mathématiques", departement: "Sciences" });

        const reponse = await client.send("post", "/api/enseignants/import", {
            enseignants: [ligne(personnel.email), ligne(adminSysteme.email), ligne(emailValide)],
        });
        expect(reponse.status).toBe(201);
        expect(reponse.body).toMatchObject({ successCount: 1, errorCount: 2, total: 3 });
        expect(reponse.body.errors.map((e) => e.email).sort()).toEqual([adminSysteme.email, personnel.email].sort());
        for (const erreur of reponse.body.errors) expect(erreur.error).toContain("rôles de ce compte sont attribués");

        await verifierIntacts(personnel, "personnel", Enseignant);
        await verifierIntacts(adminSysteme, "admin", Enseignant);
        const nouveau = await Users.findOne({ where: { email: emailValide } });
        expect(nouveau).toMatchObject({ role: "enseignant" });
        expect(await Enseignant.findByPk(nouveau.id_user)).not.toBeNull();
    });

    test("import d'étudiants : les comptes gérés sont refusés, la ligne nouvelle passe", async () => {
        const { personnel, adminSysteme } = await comptesGeres();
        Object.assign(personnel, { rolesAttendus: ["direction", "resp_planification"], porteesAttendues: [["resp_planification", "ecole"]] });
        Object.assign(adminSysteme, { rolesAttendus: ["admin_systeme"], porteesAttendues: [] });
        const identifiantValide = "etudiant.import.adm01";
        const ligne = (identifiant, email) => ({
            identifiant, email, nom: "Martin", prenom: "Alice", numero_etudiant: `ETU-${identifiant}`, niveau: "3A",
        });

        const reponse = await client.send("post", "/api/etudiants/import", {
            etudiants: [
                ligne(personnel.email, personnel.email),
                ligne(adminSysteme.email, adminSysteme.email),
                ligne(identifiantValide, "etudiant.import.adm01@hestim.test"),
            ],
        });
        expect(reponse.status).toBe(201);
        expect(reponse.body).toMatchObject({ successCount: 1, errorCount: 2, total: 3 });
        expect(reponse.body.errors.map((e) => e.identifiant).sort()).toEqual([adminSysteme.email, personnel.email].sort());
        for (const erreur of reponse.body.errors) expect(erreur.error).toContain("rôles de ce compte sont attribués");

        await verifierIntacts(personnel, "personnel", Etudiant);
        await verifierIntacts(adminSysteme, "admin", Etudiant);
        const nouveau = await Users.findOne({ where: { identifiant: identifiantValide } });
        expect(nouveau).toMatchObject({ role: "etudiant" });
        expect(await Etudiant.findByPk(nouveau.id_user)).not.toBeNull();
    });
});
