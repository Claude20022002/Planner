// ADM-01, lot c2c (annexe R154 à R160) : chaque route des fiches d'étudiants exige un droit nommé.
// Deux contre-épreuves par ligne : les rôles que le droit admet passent, ceux qui ne l'ont pas
// reçoivent 403 DROIT_REQUIS. La portée du responsable pédagogique (R154 filtrée, R155 404) est
// éprouvée à part, ainsi que l'accès de l'étudiant à sa propre fiche. Aucun rôle hors de ces droits
// ne reçoit de donnée nominative d'étudiant : l'observateur n'a pas `etudiants.lire`.
import { closeDatabase, createUser, loginAs, resetDatabase } from "../helpers/testApp.js";
import { resetRateLimiters } from "../../../middleware/rateLimiterMiddleware.js";
import { Appartenir, Etudiant, Filiere, Groupe, Users } from "../../../models/index.js";
import { remplacerRoles } from "../../../services/habilitations/attribution.js";

let admin;
let clients;
let etudiantF1;
let etudiantF2;
let etudiantSupprime;
let groupeF1;
let groupeF2;
let numeros = 0;

/** Compte du personnel portant ces rôles (et ces portées), sans fiche étudiant. */
const fiche = async (roles, portees = [], extra = {}) => {
    const compte = await createUser("personnel");
    await remplacerRoles(admin, compte.id_user, { roles, portees, ...extra });
    return compte;
};

const clientDe = async (roles, portees = [], extra = {}) => loginAs(await fiche(roles, portees, extra));

/** Place un étudiant déjà inscrit (createUser crée sa fiche) dans un groupe. */
const placer = async (compte, idGroupe) => {
    await Appartenir.create({ id_user_etudiant: compte.id_user, id_groupe: idGroupe });
    return compte;
};

beforeAll(async () => {
    await resetDatabase();
    admin = await createUser("admin");
    const f1 = await Filiere.create({ code_filiere: "ET1", nom_filiere: "Étudiants un", cycle: "licence" });
    const f2 = await Filiere.create({ code_filiere: "ET2", nom_filiere: "Étudiants deux", cycle: "master" });
    const commun = { effectif: 20, annee_scolaire: "2026-2027" };
    groupeF2 = await Groupe.create({ ...commun, nom_groupe: "ET2-M1", niveau: "M1", id_filiere: f2.id_filiere });
    groupeF1 = await Groupe.create({ ...commun, nom_groupe: "ET1-L3", niveau: "L3", id_filiere: f1.id_filiere });

    etudiantF1 = await placer(await createUser("etudiant"), groupeF2.id_groupe);
    await placer(etudiantF1, groupeF1.id_groupe);
    etudiantF2 = await placer(await createUser("etudiant"), groupeF2.id_groupe);
    await createUser("etudiant"); // sans groupe : hors de toute portée de filière
    etudiantSupprime = await createUser("etudiant");

    clients = {
        admin: await loginAs(admin),
        sco: await clientDe(["scolarite"]),
        dir: await clientDe(["direction"]),
        vie: await clientDe(["vie_scolaire"]),
        pedEcole: await clientDe(["resp_pedagogique"], [{ type: "ecole" }]),
        pedF1: await clientDe(["resp_pedagogique"], [{ type: "filiere", id_filiere: f1.id_filiere }]),
        obs: await clientDe(["observateur"], [{ role: "observateur", type: "ecole" }], { fin_le: "2027-06-30" }),
        ens: await loginAs(await createUser("enseignant")),
        pln: await clientDe(["resp_planification"], [{ role: "resp_planification", type: "ecole" }]),
        etu: await loginAs(etudiantF1),
        etu2: await loginAs(etudiantF2),
    };
});
afterAll(closeDatabase);
beforeEach(resetRateLimiters);

const autre = () => etudiantF2.id_user;

/** Fiche neuve pour une création (un compte neuf par appel). */
const nouvelleFiche = async () => {
    const compte = await fiche(["etudiant"]);
    numeros += 1;
    return { id_user: compte.id_user, numero_etudiant: `E${9500 + numeros}`, niveau: "L3" };
};

const ligneImport = () => {
    numeros += 1;
    return { etudiants: [{ email: `etuimport${numeros}@hestim.test`, nom: "Import", prenom: "Test", numero_etudiant: `E${9800 + numeros}`, niveau: "L3" }] };
};

const LIGNES = [
    { ligne: "R154", titre: "liste", methode: "get", url: () => "/api/etudiants?limit=100", admis: ["sco", "dir", "vie", "pedF1", "pedEcole", "admin"], refuses: ["ens", "pln", "obs", "etu"] },
    // R155 : le responsable pédagogique n'est admis qu'à portée de l'étudiant (test de portée plus bas)
    { ligne: "R155", titre: "une fiche", methode: "get", url: () => `/api/etudiants/${autre()}`, admis: ["sco", "dir", "vie", "pedEcole", "admin"], refuses: ["ens", "pln", "obs", "etu"] },
    { ligne: "R156", titre: "créer une fiche", methode: "post", url: () => "/api/etudiants", corps: nouvelleFiche, admis: ["sco", "admin"], refuses: ["dir", "vie", "pedEcole", "ens"] },
    { ligne: "R157", titre: "mettre à jour une fiche", methode: "put", url: () => `/api/etudiants/${autre()}`, corps: () => ({ niveau: "M2" }), admis: ["sco"], refuses: ["dir", "pedEcole", "ens", "etu"] },
    { ligne: "R158", titre: "supprimer une fiche", methode: "delete", url: () => `/api/etudiants/${etudiantSupprime.id_user}`, admis: ["sco"], refuses: ["dir", "vie", "pedEcole"] },
    { ligne: "R159", titre: "importer des fiches", methode: "post", url: () => "/api/etudiants/import", corps: ligneImport, admis: ["sco"], refuses: ["dir", "pedEcole"] },
    { ligne: "R160", titre: "réparer les groupes", methode: "post", url: () => "/api/etudiants/sync-groupes", admis: ["sco"], refuses: ["dir", "vie", "pedEcole"] },
];

const appel = async (nom, { methode, url, corps }) => {
    const client = clients[nom];
    const adresse = url();
    if (methode === "get") return client.get(adresse);
    return client.send(methode, adresse, corps ? await corps() : {});
};

describe.each(LIGNES)("$ligne — $titre", ({ ligne, methode, url, corps, admis, refuses }) => {
    const ligneCourante = { methode, url, corps };

    test("les rôles que le droit admet passent", async () => {
        for (const nom of admis) {
            const res = await appel(nom, ligneCourante);
            if (res.status === 403) throw new Error(`${ligne} : ${nom} a ce droit et reçoit 403 ${JSON.stringify(res.body)}`);
            expect(res.status).toBeLessThan(400);
        }
    });

    test("sans le droit : 403 DROIT_REQUIS", async () => {
        for (const nom of refuses) {
            const res = await appel(nom, ligneCourante);
            expect({ role: nom, statut: res.status }).toEqual({ role: nom, statut: 403 });
            expect(res.body.code).toBe("DROIT_REQUIS");
        }
    });
});

test("R154 : la liste est filtrée à la portée du responsable pédagogique", async () => {
    const res = await clients.pedF1.get("/api/etudiants?limit=100");
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([expect.objectContaining({
        id_user: etudiantF1.id_user,
        id_groupe: groupeF1.id_groupe,
        appartenance: expect.objectContaining({ id_groupe: groupeF1.id_groupe }),
    })]);
    expect((await clients.pedF1.get(`/api/etudiants?id_groupe=${groupeF2.id_groupe}`)).body.data).toEqual([]);
    const tous = (await clients.sco.get("/api/etudiants?limit=100")).body.data.map((e) => e.id_user);
    expect(tous).toEqual(expect.arrayContaining([etudiantF1.id_user, etudiantF2.id_user]));
});

// fix-recherche-comptes : la recherche passe par le serveur et ne peut jamais élargir la portée
test("R154 et recherche : un étudiant hors de la portée reste introuvable, même par son nom", async () => {
    const donnees = (reponse) => reponse.body.data.map((e) => e.id_user);
    const nomF2 = encodeURIComponent(etudiantF2.nom);
    const horsPortee = await clients.pedF1.get(`/api/etudiants?q=${nomF2}`);
    expect(horsPortee.status).toBe(200);
    expect(horsPortee.body).toMatchObject({ data: [], pagination: { total: 0 } });
    // « Nom4 » trouve aussi « Nom40 » : la scolarité, sans limite de portée, le trouve parmi d'autres
    expect(donnees(await clients.sco.get(`/api/etudiants?q=${nomF2}`))).toContain(etudiantF2.id_user);

    // Dans la portée : par le numéro d'étudiant, par le nom ou le prénom du compte
    const numeroF1 = (await Etudiant.findByPk(etudiantF1.id_user)).numero_etudiant;
    for (const q of [numeroF1, etudiantF1.nom, etudiantF1.prenom]) {
        expect({ q, ids: donnees(await clients.pedF1.get(`/api/etudiants?q=${encodeURIComponent(q)}`)) }).toEqual({ q, ids: [etudiantF1.id_user] });
    }
});

test("R155 : hors de sa portée, la fiche répond 404 comme une fiche inexistante", async () => {
    const fiche = await clients.pedF1.get(`/api/etudiants/${etudiantF1.id_user}`);
    expect(fiche.status).toBe(200);
    expect(fiche.body).toMatchObject({
        id_groupe: groupeF1.id_groupe,
        groupe: { id_groupe: groupeF1.id_groupe },
        appartenance: { id_groupe: groupeF1.id_groupe },
    });
    const horsPortee = await clients.pedF1.get(`/api/etudiants/${etudiantF2.id_user}`);
    const inexistant = await clients.pedF1.get("/api/etudiants/999999");
    expect(horsPortee.status).toBe(404);
    expect(horsPortee.body).toEqual(inexistant.body);
});

test("R156 : un compte sans le rôle étudiant ne reçoit pas de fiche", async () => {
    const compte = await createUser("personnel");
    const res = await clients.sco.send("post", "/api/etudiants", {
        id_user: compte.id_user, numero_etudiant: "E9990", niveau: "M1",
    });
    expect(res.status).toBe(409);
    expect(res.body.code).toBe("role_etudiant_requis");
    expect(await Etudiant.findByPk(compte.id_user)).toBeNull();
});

describe("R156, R157, R159 : le groupe est vérifié avant toute écriture", () => {
    const classes = async (id) => (await Appartenir.findAll({ where: { id_user_etudiant: id } })).map((a) => a.id_groupe);

    test("mise à jour refusée : l'étudiant garde sa classe et sa fiche", async () => {
        const compte = await placer(await createUser("etudiant"), groupeF1.id_groupe);
        const avant = (await Etudiant.findByPk(compte.id_user)).niveau;
        for (const id_groupe of [999999, "abc", [groupeF2.id_groupe], -1, { a: 1 }, 1e12]) {
            const res = await clients.sco.send("put", `/api/etudiants/${compte.id_user}`, { niveau: "M2", id_groupe });
            expect({ id_groupe, statut: res.status }).toEqual({ id_groupe, statut: 400 });
        }
        expect(await classes(compte.id_user)).toEqual([groupeF1.id_groupe]);
        expect((await Etudiant.findByPk(compte.id_user)).niveau).toBe(avant);
        const change = await clients.sco.send("put", `/api/etudiants/${compte.id_user}`, { id_groupe: String(groupeF2.id_groupe) });
        expect(change.status).toBe(200);
        expect(await classes(compte.id_user)).toEqual([groupeF2.id_groupe]);
        expect((await clients.sco.send("put", `/api/etudiants/${compte.id_user}`, { id_groupe: "" })).status).toBe(200);
        expect(await classes(compte.id_user)).toEqual([]);
    });

    test("mise à jour : champ inconnu, liste ou texte vide refusés sans répéter la valeur", async () => {
        for (const corps of [{ role: "admin" }, { niveau: ["M2"] }, { niveau: " " }, { numero_etudiant: { a: 1 } }, { niveau: "x".repeat(256) }, { date_inscription: "hier" }]) {
            const res = await clients.sco.send("put", `/api/etudiants/${autre()}`, corps);
            expect({ corps, statut: res.status }).toEqual({ corps, statut: 400 });
            for (const erreur of res.body.errors) expect(erreur).not.toHaveProperty("value");
        }
    });

    test("création et import : groupe inconnu, ni compte ni fiche", async () => {
        const nouvelle = await nouvelleFiche();
        expect((await clients.sco.send("post", "/api/etudiants", { ...nouvelle, id_groupe: 999999 })).status).toBe(400);
        expect(await Etudiant.findByPk(nouvelle.id_user)).toBeNull();
        const { etudiants } = ligneImport();
        const res = await clients.sco.send("post", "/api/etudiants/import", { etudiants: [{ ...etudiants[0], id_groupe: 999999 }] });
        expect(res.body).toMatchObject({ successCount: 0, errorCount: 1 });
        expect(await Users.findOne({ where: { email: etudiants[0].email } })).toBeNull();
    });
});

test("R159 : l'import ne convertit pas un compte existant", async () => {
    const compte = await createUser("enseignant");
    const { etudiants } = ligneImport();
    etudiants[0].email = compte.email;
    const res = await clients.sco.send("post", "/api/etudiants/import", { etudiants });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ successCount: 0, errorCount: 1 });
    expect((await Users.findByPk(compte.id_user)).role).toBe("enseignant");
    expect(await Etudiant.findByPk(compte.id_user)).toBeNull();
});

test("R155 : l'étudiant lit sa propre fiche, jamais celle d'un autre", async () => {
    const sienne = await clients.etu.get(`/api/etudiants/${etudiantF1.id_user}`);
    expect(sienne.status).toBe(200);
    expect(sienne.body.numero_etudiant).toBe((await Etudiant.findByPk(etudiantF1.id_user)).numero_etudiant);
    expect((await clients.etu.get(`/api/etudiants/${etudiantF2.id_user}`)).status).toBe(403);
    expect((await clients.etu.get("/api/etudiants/invalide")).status).toBe(400);
});
