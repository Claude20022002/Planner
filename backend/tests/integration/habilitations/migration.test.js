// ADM-01, lot a (plan, § 8.3) : montée, descente et reprise des migrations 0108 puis 0112 (avenant
// des douze rôles).
import sequelize from "../../../config/db.js";
import { migrator } from "../../../migrations/migrator.js";
import { Enseignant, Etudiant, Filiere, ResponsableFiliere, Users } from "../../../models/index.js";
import { remplacerRoles } from "../../../services/habilitations/attribution.js";
import { ROLES_PERSONNEL } from "../../../services/habilitations/codes.js";
import { hashPassword } from "../../../utils/passwordHelper.js";
import { closeDatabase, createUser, loginAs, PASSWORD, resetDatabase } from "../helpers/testApp.js";

const MIGRATION = "0108-roles-habilitations.js";
const sansMiroir = { habilitationsGerees: true }; // tables absentes : pas de recopie par les crochets
let numero = 0;

const descendre = () => migrator.down({ to: MIGRATION });
const monter = () => migrator.up();

/** Compte écrit pendant que la migration est défaite (ancien schéma). */
const compteAncien = async (role, { actif = true, mfa = false } = {}) => {
    numero += 1;
    const user = await Users.create(
        { nom: `Ancien${numero}`, prenom: "Test", email: `ancien${numero}@hestim.test`, role, actif, mfa_active: mfa, password_hash: await hashPassword(PASSWORD) },
        sansMiroir
    );
    if (role === "enseignant") await Enseignant.create({ id_user: user.id_user, specialite: "Info", departement: "Info" });
    if (role === "etudiant") await Etudiant.create({ id_user: user.id_user, numero_etudiant: `M${numero}`, niveau: "3A" });
    return user;
};

const lignes = async (sql, replacements = {}) => (await sequelize.query(sql, { replacements }))[0];
// Tri en JavaScript : ORDER BY sur un ENUM suit l'ordre de l'énumération, pas l'alphabet
const rolesDe = async (idUser) => (await lignes("SELECT role FROM RolesComptes WHERE id_user = :idUser", { idUser })).map((l) => l.role).sort();
const porteesDe = async (idUser) => (await lignes("SELECT role, type, id_filiere FROM PorteesRoles WHERE id_user = :idUser", { idUser })).map((p) => [p.role, p.type, p.id_filiere]).sort();
const tableExiste = async (nom) => (await lignes("SELECT COUNT(*) AS n FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = :nom", { nom }))[0].n > 0;

beforeEach(async () => {
    await resetDatabase({ reconstruire: true });
});

afterAll(async () => {
    await closeDatabase();
});

test("montée : rôles et portées repris, journal, avis V1, aucun compte actif sans rôle", async () => {
    await descendre();
    expect(await tableExiste("RolesComptes")).toBe(false);
    const admin = await compteAncien("admin", { mfa: true });
    const adminSansMfa = await compteAncien("admin");
    const resp1 = await compteAncien("enseignant");
    const resp2 = await compteAncien("enseignant", { mfa: true });
    const enseignant = await compteAncien("enseignant");
    const etudiant = await compteAncien("etudiant");
    const inactif = await compteAncien("enseignant", { actif: false });
    const [f1, f2] = await Promise.all([Filiere.create({ code_filiere: "MIG1", nom_filiere: "Un" }), Filiere.create({ code_filiere: "MIG2", nom_filiere: "Deux" })]);
    await ResponsableFiliere.bulkCreate(
        [{ id_user: resp1.id_user, id_filiere: f1.id_filiere }, { id_user: resp1.id_user, id_filiere: f2.id_filiere }, { id_user: resp2.id_user, id_filiere: f2.id_filiere }],
        sansMiroir
    );

    await monter();

    for (const a of [admin, adminSansMfa]) {
        expect(await rolesDe(a.id_user)).toEqual([...ROLES_PERSONNEL].sort());
        // A15 : les comptes `admin` repris portent les rôles 4 et 9 à portée école
        expect(await porteesDe(a.id_user)).toEqual([
            ["resp_pedagogique", "ecole", null],
            ["resp_planification", "ecole", null],
        ]);
    }
    expect(await rolesDe(resp1.id_user)).toEqual(["enseignant", "resp_pedagogique", "resp_planification"]);
    expect(await porteesDe(resp1.id_user)).toEqual([
        ["resp_pedagogique", "filiere", f1.id_filiere],
        ["resp_pedagogique", "filiere", f2.id_filiere],
        ["resp_planification", "filiere", f1.id_filiere],
        ["resp_planification", "filiere", f2.id_filiere],
    ]);
    expect(await rolesDe(resp2.id_user)).toEqual(["enseignant", "resp_pedagogique", "resp_planification"]);
    expect(await porteesDe(resp2.id_user)).toEqual([
        ["resp_pedagogique", "filiere", f2.id_filiere],
        ["resp_planification", "filiere", f2.id_filiere],
    ]);
    expect(await rolesDe(enseignant.id_user)).toEqual(["enseignant"]);
    expect(await rolesDe(etudiant.id_user)).toEqual(["etudiant"]);
    expect(await rolesDe(inactif.id_user)).toEqual(["enseignant"]);
    // Valeur de compatibilité inchangée pour les comptes repris
    expect((await Users.findByPk(resp1.id_user)).role).toBe("enseignant");
    expect((await Users.findByPk(admin.id_user)).role).toBe("admin");

    // Avenant : les deux énumérations passent à treize codes, la date de fin de l'observateur existe
    for (const table of ["RolesComptes", "PorteesRoles"]) {
        const [colonne] = await lignes("SELECT COLUMN_TYPE AS t FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = :table AND COLUMN_NAME = 'role'", { table });
        expect(colonne.t.split(",")).toHaveLength(13);
        expect(colonne.t).toContain("'resp_planification'");
        expect(colonne.t).toContain("'vie_scolaire'");
    }
    const [finLe] = await lignes("SELECT IS_NULLABLE AS n FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'RolesComptes' AND COLUMN_NAME = 'fin_le'");
    expect(finLe.n).toBe("YES");

    // Le dernier : resetDatabase a déjà écrit le sien, sur une base vide
    const [journal] = await lignes("SELECT details FROM JournalSecurite WHERE evenement = 'roles_repris' ORDER BY id_evenement DESC LIMIT 1");
    const details = typeof journal.details === "string" ? JSON.parse(journal.details) : journal.details;
    expect(details.comptes_par_role).toMatchObject({ admin_systeme: 2, enseignant: 4, etudiant: 1, resp_pedagogique: 4 });
    expect(details.administrateur_systeme_exige).toBe(true);
    expect(details.double_authentification_a_configurer).toEqual([resp1.id_user]);

    // V1 : l'ancien responsable sans double authentification, et un résumé pour chaque administrateur système
    const avis = await lignes("SELECT id_user, titre FROM Notifications ORDER BY id_user");
    expect(avis.map((a) => a.id_user).sort()).toEqual([admin.id_user, adminSansMfa.id_user, resp1.id_user].sort());
    expect(avis.find((a) => a.id_user === resp1.id_user).titre).toBe("Double authentification à configurer");
});

test("une base sans admin actif : la montée réussit sans administrateur système et le dit", async () => {
    await descendre();
    await compteAncien("admin", { actif: false });
    await compteAncien("enseignant");
    await monter();
    const [journal] = await lignes("SELECT details FROM JournalSecurite WHERE evenement = 'roles_repris' ORDER BY id_evenement DESC LIMIT 1");
    const details = typeof journal.details === "string" ? JSON.parse(journal.details) : journal.details;
    expect(details.administrateur_systeme_exige).toBe(false);
});

test("descente puis remontée sans attribution : même résultat, Users.role et responsables inchangés", async () => {
    const admin = await createUser("admin");
    const resp = await createUser("enseignant");
    const filiere = await Filiere.create({ code_filiere: "ALR", nom_filiere: "Aller-retour" });
    await ResponsableFiliere.create({ id_user: resp.id_user, id_filiere: filiere.id_filiere });
    const avant = { admin: await rolesDe(admin.id_user), resp: await rolesDe(resp.id_user), portees: await porteesDe(resp.id_user) };
    expect(avant.resp).toEqual(["enseignant", "resp_pedagogique", "resp_planification"]);

    await descendre();
    expect(await tableExiste("PorteesRoles")).toBe(false);
    const [colonne] = await lignes("SELECT COLUMN_TYPE AS t FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'Users' AND COLUMN_NAME = 'role'");
    expect(colonne.t).toBe("enum('admin','enseignant','etudiant')");
    await monter();

    expect({ admin: await rolesDe(admin.id_user), resp: await rolesDe(resp.id_user), portees: await porteesDe(resp.id_user) }).toEqual(avant);
    expect((await Users.findByPk(resp.id_user)).role).toBe("enseignant");
    expect(await ResponsableFiliere.count({ where: { id_user: resp.id_user } })).toBe(1);
});

test("descente refusée après une attribution hors migration : message, rien n'est supprimé", async () => {
    const admin = await createUser("admin");
    const comptable = await createUser("enseignant");
    await remplacerRoles(admin, comptable.id_user, { roles: ["comptabilite"] });
    expect((await Users.findByPk(comptable.id_user)).role).toBe("personnel");

    await expect(descendre()).rejects.toThrow(/attribués? hors de la migration/);
    expect(await tableExiste("RolesComptes")).toBe(true);
    expect(await rolesDe(comptable.id_user)).toEqual(["comptabilite"]);
});

test("descente de 0112 refusée après un rôle d'avenant attribué ou une date de fin posée", async () => {
    const admin = await createUser("admin");
    const observateur = await createUser("enseignant");
    await remplacerRoles(admin, observateur.id_user, { roles: ["observateur"], portees: [{ role: "observateur", type: "ecole" }], fin_le: new Date(Date.now() + 86400000) });

    await expect(descendre()).rejects.toThrow(/rôle d'avenant attribué/);
    expect(await tableExiste("RolesComptes")).toBe(true);
    expect(await rolesDe(observateur.id_user)).toEqual(["observateur"]);
});

test("une session ouverte avant la montée reste valide après", async () => {
    const enseignant = await createUser("enseignant");
    const client = await loginAs(enseignant);
    await descendre();
    await monter();
    const res = await client.get("/api/auth/me");
    expect(res.status).toBe(200);
    expect(res.body.user.roles).toEqual(["enseignant"]);
});
