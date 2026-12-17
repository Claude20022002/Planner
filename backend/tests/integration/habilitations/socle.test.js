// ADM-01, lot a (plan, § 4.6 à § 4.8 et § 8.4) : /auth/me, miroir de l'ancien chemin, attribution,
// dernier administrateur système, double authentification. Avenant des douze rôles : huit rôles du
// personnel, rôle 9 du responsable de filière, observateur à date de fin.
import { Filiere, JournalSecurite, PorteeRole, RoleCompte, Users } from "../../../models/index.js";
import { ROLES_PERSONNEL } from "../../../services/habilitations/codes.js";
import { remplacerRoles, verifierDernierAdminSysteme } from "../../../services/habilitations/attribution.js";
import { verifierCible } from "../../../services/desactivation/regles.js";
import { avecRoles } from "../../../services/habilitations/roles.js";
import { etatMfa, mfaObligatoire } from "../../../services/mfa.js";
import { closeDatabase, createUser, loginAs, resetDatabase } from "../helpers/testApp.js";

// Tri en JavaScript : ORDER BY sur un ENUM suit l'ordre de l'énumération, pas l'alphabet
const roles = async (idUser) => (await RoleCompte.findAll({ where: { id_user: idUser } })).map((r) => r.role).sort();
const recharge = async (user) => avecRoles(await Users.findByPk(user.id_user));

let admin;
let filiere;

beforeEach(async () => {
    await resetDatabase();
    admin = await createUser("admin");
    filiere = await Filiere.create({ code_filiere: "SOC", nom_filiere: "Socle" });
});

afterAll(async () => {
    await closeDatabase();
});

describe("/api/auth/me", () => {
    test("un admin repris : huit rôles, portées école des rôles 4 et 9 ; role reste « admin »", async () => {
        const res = await (await loginAs(admin)).get("/api/auth/me");
        expect(res.status).toBe(200);
        expect(res.body.user.role).toBe("admin");
        expect(res.body.user.roles.sort()).toEqual([...ROLES_PERSONNEL].sort());
        expect(res.body.user.portees.map((p) => `${p.role}:${p.type}`).sort()).toEqual(["resp_pedagogique:ecole", "resp_planification:ecole"]);
        expect(res.body.user.droits).toEqual(expect.arrayContaining(["comptes.roles", "planning.generer", "planning.valider"]));
        expect(res.body.user).not.toHaveProperty("rolesComptes");
    });

    test("un étudiant : son seul rôle, aucun droit d'écriture du personnel", async () => {
        const etudiant = await createUser("etudiant");
        const res = await (await loginAs(etudiant)).get("/api/auth/me");
        expect(res.body.user.roles).toEqual(["etudiant"]);
        expect(res.body.user.droits).not.toContain("etudiants.lire");
    });
});

describe("miroir de l'ancien chemin d'écriture", () => {
    test("nommer puis retirer un responsable de filière donne puis retire les rôles 4 et 9 à portée filière", async () => {
        const enseignant = await createUser("enseignant");
        const client = await loginAs(admin);
        expect((await client.send("post", `/api/filieres/${filiere.id_filiere}/responsables`, { id_user: enseignant.id_user })).status).toBe(201);
        expect(await roles(enseignant.id_user)).toEqual(["enseignant", "resp_pedagogique", "resp_planification"]);
        expect((await PorteeRole.findAll({ where: { id_user: enseignant.id_user } })).map((p) => [p.role, p.type, p.id_filiere]).sort()).toEqual([
            ["resp_pedagogique", "filiere", filiere.id_filiere],
            ["resp_planification", "filiere", filiere.id_filiere],
        ]);
        expect((await client.get("/api/auth/me")).status).toBe(200);

        expect((await client.send("delete", `/api/filieres/${filiere.id_filiere}/responsables/${enseignant.id_user}`)).status).toBe(200);
        expect(await roles(enseignant.id_user)).toEqual(["enseignant"]);
        expect(await PorteeRole.count({ where: { id_user: enseignant.id_user } })).toBe(0);
    });

    test("un changement de Users.role par l'ancien chemin recalcule les rôles", async () => {
        const compte = await createUser("enseignant");
        await compte.update({ role: "admin" });
        expect((await roles(compte.id_user)).length).toBe(ROLES_PERSONNEL.length);
        await Users.update({ role: "enseignant" }, { where: { id_user: compte.id_user } });
        expect(await roles(compte.id_user)).toEqual(["enseignant"]);
    });
});

describe("attribution", () => {
    test("donner des rôles : compatibilité, miroir des responsables, journal", async () => {
        const compte = await createUser("enseignant");
        const resultat = await remplacerRoles(admin, compte.id_user, {
            roles: ["enseignant", "resp_pedagogique"],
            portees: [{ role: "resp_pedagogique", type: "filiere", id_filiere: filiere.id_filiere }, { role: "resp_pedagogique", type: "filiere_niveau", id_filiere: filiere.id_filiere, niveau: "L3" }],
        });
        expect(resultat.role).toBe("enseignant");
        expect(await roles(compte.id_user)).toEqual(["enseignant", "resp_pedagogique"]);
        expect(await RoleCompte.count({ where: { id_user: compte.id_user, attribue_par: admin.id_user } })).toBe(2);
        const evenements = (await JournalSecurite.findAll({ where: { id_user: compte.id_user } })).map((e) => e.evenement).sort();
        expect(evenements).toEqual(["portee_modifiee", "role_attribue"]);

        // Retrait du rôle 4 : sa portée et la ligne de responsable partent avec lui
        await remplacerRoles(admin, compte.id_user, { roles: ["resp_salles"] });
        expect((await Users.findByPk(compte.id_user)).role).toBe("personnel");
        expect(await PorteeRole.count({ where: { id_user: compte.id_user } })).toBe(0);
    });

    test("refus : soi-même, sans être administrateur système, étudiant ou observateur cumulé, parent, filière inconnue", async () => {
        const autre = await createUser("enseignant");
        const etudiant = await createUser("etudiant");
        await expect(remplacerRoles(admin, admin.id_user, { roles: ["direction"] })).rejects.toMatchObject({ status: 403, code: "soi_meme" });
        await expect(remplacerRoles(autre, etudiant.id_user, { roles: ["etudiant"] })).rejects.toMatchObject({ status: 403, code: "droit_requis" });
        await expect(remplacerRoles(admin, etudiant.id_user, { roles: ["etudiant", "enseignant"] })).rejects.toMatchObject({ status: 409, code: "role_seul" });
        await expect(remplacerRoles(admin, autre.id_user, { roles: ["observateur", "direction"], portees: [{ role: "observateur", type: "ecole" }], fin_le: new Date(Date.now() + 86400000) })).rejects.toMatchObject({ status: 409, code: "role_seul" });
        await expect(remplacerRoles(admin, autre.id_user, { roles: ["parent"] })).rejects.toMatchObject({ status: 409, code: "role_non_attribuable" });
        await expect(remplacerRoles(admin, autre.id_user, { roles: ["resp_pedagogique"], portees: [{ type: "filiere", id_filiere: 99999 }] })).rejects.toMatchObject({ code: "portee_invalide" });
        expect(await roles(autre.id_user)).toEqual(["enseignant"]);
    });

    test("un compte géré ne change pas Users.role par l'ancien formulaire (409 role_gere)", async () => {
        const compte = await createUser("enseignant");
        await remplacerRoles(admin, compte.id_user, {
            roles: ["enseignant", "resp_planification"],
            portees: [{ role: "resp_planification", type: "ecole" }],
        });
        const client = await loginAs(admin);
        const change = await client.send("put", `/api/users/${compte.id_user}`, { nom: "Nouveau", role: "admin" });
        expect([change.status, change.body.code]).toEqual([409, "role_gere"]);
        expect((await Users.findByPk(compte.id_user)).role).toBe("enseignant");
        // Un rôle identique reste accepté : le formulaire renvoie l'objet entier
        const identique = await client.send("put", `/api/users/${compte.id_user}`, { nom: "Nouveau", role: "enseignant" });
        expect(identique.status).toBe(200);
    });

    test("le dernier administrateur système actif est gardé (409 dernier_admin_systeme)", async () => {
        // Un administrateur système actif qui agit sur un autre compte compte lui-même : la règle
        // protège la désactivation programmée (sans acteur) et les lots de comptes
        await expect(verifierDernierAdminSysteme(admin.id_user)).rejects.toMatchObject({ status: 409, code: "dernier_admin_systeme" });
        await expect(verifierCible(null, admin)).rejects.toMatchObject({ status: 409 });
        const second = await createUser("admin");
        await expect(verifierDernierAdminSysteme(admin.id_user)).resolves.toBeUndefined();
        // Retirer le rôle à l'autre : permis tant qu'il en reste un actif
        await remplacerRoles(admin, second.id_user, { roles: ["direction"] });
        await expect(verifierDernierAdminSysteme(admin.id_user)).rejects.toMatchObject({ code: "dernier_admin_systeme" });
        // Un administrateur système inactif ne compte pas
        await remplacerRoles(admin, second.id_user, { roles: ["admin_systeme"] });
        await Users.update({ actif: false }, { where: { id_user: second.id_user } });
        await expect(verifierDernierAdminSysteme(admin.id_user)).rejects.toMatchObject({ code: "dernier_admin_systeme" });
    });

    test("l'observateur : date de fin à venir obligatoire, puis rôle échu ferme la session (A11)", async () => {
        const observateur = await createUser("enseignant");
        const portee = [{ role: "observateur", type: "ecole" }];
        await expect(remplacerRoles(admin, observateur.id_user, { roles: ["observateur"], portees: portee })).rejects.toMatchObject({ status: 400, code: "date_fin_requise" });
        await remplacerRoles(admin, observateur.id_user, { roles: ["observateur"], portees: portee, fin_le: new Date(Date.now() + 86400000) });

        const client = await loginAs(observateur);
        const ouvert = await client.get("/api/auth/me");
        expect(ouvert.status).toBe(200);
        expect(ouvert.body.user.roles).toEqual(["observateur"]);
        expect(ouvert.body.user.droits).toContain("observation.lire");

        // Mandat écoulé : le rôle ne donne plus rien et la session se ferme à la requête suivante
        await RoleCompte.update({ fin_le: new Date(Date.now() - 86400000) }, { where: { id_user: observateur.id_user } });
        const ferme = await client.get("/api/auth/me");
        expect(ferme.status).toBe(401);
        expect(ferme.body.code).toBe("role_echu");
    });
});

describe("double authentification (§ 4.8)", () => {
    const avant = process.env.MFA_ADMINS_OBLIGATOIRE;
    beforeEach(() => {
        process.env.MFA_ADMINS_OBLIGATOIRE = "true";
    });
    afterEach(() => {
        process.env.MFA_ADMINS_OBLIGATOIRE = avant;
    });

    test("obligatoire pour un rôle du personnel, y compris l'ancien responsable ; possible pour l'enseignant ; fermée à l'étudiant", async () => {
        const responsable = await createUser("enseignant");
        const enseignant = await createUser("enseignant");
        const comptable = await createUser("enseignant");
        const etudiant = await createUser("etudiant");
        await remplacerRoles(admin, responsable.id_user, { roles: ["enseignant", "resp_pedagogique"], portees: [{ type: "filiere", id_filiere: filiere.id_filiere }] });
        await remplacerRoles(admin, comptable.id_user, { roles: ["comptabilite"] });

        expect(mfaObligatoire(await recharge(admin))).toBe(true);
        expect(mfaObligatoire(await recharge(responsable))).toBe(true);
        expect(mfaObligatoire(await recharge(comptable))).toBe(true);
        expect(mfaObligatoire(await recharge(enseignant))).toBe(false);
        expect((await etatMfa(await recharge(enseignant))).possible).toBe(true);
        expect((await etatMfa(await recharge(etudiant))).possible).toBe(false);
    });

    test("le compte « personnel » qui se connecte doit configurer la double authentification", async () => {
        const comptable = await createUser("enseignant");
        await remplacerRoles(admin, comptable.id_user, { roles: ["comptabilite"] });
        const res = await (await loginAs(comptable)).get("/api/auth/me");
        expect(res.body.user.mfa_a_configurer).toBe(true);
        expect(res.body.user.role).toBe("personnel");
    });
});
