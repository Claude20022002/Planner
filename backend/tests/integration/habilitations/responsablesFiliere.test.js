// ADM-01, correctif de sécurité (relecture de la PR #437) : les routes d'avant nommant un responsable
// de filière écrivent ResponsablesFilieres, dont le miroir tire les rôles 4 et 9. Un compte dont les
// rôles ont été attribués (attribue_par renseigné) ne s'écrit plus par ce chemin : 409 compte_gere,
// rôles et portées intacts. Un compte non géré garde le comportement d'avant, sans régression.
import { Filiere, PorteeRole, RoleCompte } from "../../../models/index.js";
import { remplacerRoles } from "../../../services/habilitations/attribution.js";
import { closeDatabase, createUser, loginAs, resetDatabase } from "../helpers/testApp.js";

// Tri en JavaScript : ORDER BY sur un ENUM suit l'ordre de l'énumération, pas l'alphabet
const roles = async (idUser) => (await RoleCompte.findAll({ where: { id_user: idUser } })).map((r) => r.role).sort();

let admin;
let filiere;

beforeEach(async () => {
    await resetDatabase();
    admin = await createUser("admin");
    filiere = await Filiere.create({ code_filiere: "RGF", nom_filiere: "Responsables de filière" });
});

afterAll(async () => {
    await closeDatabase();
});

test("un compte géré refuse la nomination comme le retrait (409 compte_gere), rôles intacts", async () => {
    const cible = await createUser("enseignant");
    await remplacerRoles(admin, cible.id_user, {
        roles: ["enseignant", "resp_planification"],
        portees: [{ role: "resp_planification", type: "ecole" }],
    });
    const avant = await roles(cible.id_user);
    expect(avant).toEqual(["enseignant", "resp_planification"]);

    const client = await loginAs(admin);
    const nomination = await client.send("post", `/api/filieres/${filiere.id_filiere}/responsables`, { id_user: cible.id_user });
    expect([nomination.status, nomination.body.code]).toEqual([409, "compte_gere"]);
    const retrait = await client.send("delete", `/api/filieres/${filiere.id_filiere}/responsables/${cible.id_user}`);
    expect([retrait.status, retrait.body.code]).toEqual([409, "compte_gere"]);

    expect(await roles(cible.id_user)).toEqual(avant);
    expect(await PorteeRole.count({ where: { id_user: cible.id_user } })).toBe(1);
});

test("un compte non géré garde le comportement d'avant : la nomination puis le retrait passent", async () => {
    const enseignant = await createUser("enseignant");
    const client = await loginAs(admin);
    expect((await client.send("post", `/api/filieres/${filiere.id_filiere}/responsables`, { id_user: enseignant.id_user })).status).toBe(201);
    expect(await roles(enseignant.id_user)).toEqual(["enseignant", "resp_pedagogique", "resp_planification"]);
    expect((await client.send("delete", `/api/filieres/${filiere.id_filiere}/responsables/${enseignant.id_user}`)).status).toBe(200);
    expect(await roles(enseignant.id_user)).toEqual(["enseignant"]);
});
