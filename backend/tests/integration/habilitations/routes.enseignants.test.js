// ADM-01, lot c2c (annexe R106 à R117) : chaque route des fiches d'enseignants exige un droit nommé,
// jamais un rôle écrit en dur. Deux contre-épreuves par ligne : les rôles que le droit admet passent,
// ceux qui ne l'ont pas reçoivent 403 DROIT_REQUIS ; la seule ligne à portée (R107) est filtrée pour
// le responsable pédagogique. Les rôles viennent de services/habilitations/attribution.js : la base
// décide, relue à chaque requête (jamais le jeton).
import { closeDatabase, createUser, loginAs, resetDatabase } from "../helpers/testApp.js";
import { resetRateLimiters } from "../../../middleware/rateLimiterMiddleware.js";
import { Cours, CoursComposante, Creneau, Enseignement, EnseignementEnseignant, Filiere } from "../../../models/index.js";
import { remplacerRoles } from "../../../services/habilitations/attribution.js";

let admin;
let clients;
let creneau;
let enseignantF1;
let enseignantF2;
let enseignantSupprime;
let enseignantSupprime2;
let titulaireSansDroit;
let importes = 0;

/** Compte du personnel portant ces rôles (et ces portées), sans fiche enseignant. */
const fiche = async (roles, portees = [], extra = {}) => {
    const compte = await createUser("personnel");
    await remplacerRoles(admin, compte.id_user, { roles, portees, ...extra });
    return compte;
};

const clientDe = async (roles, portees = [], extra = {}) => loginAs(await fiche(roles, portees, extra));

/** Un service (enseignement × enseignant) sur un module de la filière : ce qui situe un enseignant. */
const service = async (idUser, idFiliere) => {
    const module = await Cours.create({
        code_cours: `M${idFiliere}${idUser}`, nom_cours: "Module", niveau: "M1",
        volume_horaire: 21, type_cours: "CM", semestre: "S1", id_filiere: idFiliere,
    });
    const composante = await CoursComposante.create({ id_cours: module.id_cours, type: "CM", volume_heures: 21 });
    const enseignement = await Enseignement.create({ id_composante: composante.id_composante, heures_prevues: 21 });
    await EnseignementEnseignant.create({
        id_enseignement: enseignement.id_enseignement, id_user: idUser, role: "principal", statut_service: "accepte",
    });
};

beforeAll(async () => {
    await resetDatabase();
    admin = await createUser("admin");
    enseignantF1 = await createUser("enseignant");
    enseignantF2 = await createUser("enseignant");
    enseignantSupprime = await createUser("enseignant");
    enseignantSupprime2 = await createUser("enseignant");
    creneau = await Creneau.create({ jour_semaine: "lundi", heure_debut: "09:00:00", heure_fin: "10:45:00", duree_minutes: 105, rang: 1 });
    const f1 = await Filiere.create({ code_filiere: "EN1", nom_filiere: "Enseignants un", cycle: "licence" });
    const f2 = await Filiere.create({ code_filiere: "EN2", nom_filiere: "Enseignants deux", cycle: "master" });
    await service(enseignantF1.id_user, f1.id_filiere);
    await service(enseignantF2.id_user, f2.id_filiere);

    // Un enseignant passé comptable : sa fiche existe, il n'a plus le droit de lire les fiches
    titulaireSansDroit = await createUser("enseignant");
    await remplacerRoles(admin, titulaireSansDroit.id_user, { roles: ["comptabilite"] });

    clients = {
        admin: await loginAs(admin),
        ens: await loginAs(enseignantF1),
        int: await clientDe(["intervenant"]),
        dir: await clientDe(["direction"]),
        sco: await clientDe(["scolarite"]),
        vie: await clientDe(["vie_scolaire"]),
        cpt: await clientDe(["comptabilite"]),
        sal: await clientDe(["resp_salles"]),
        pln: await clientDe(["resp_planification"], [{ role: "resp_planification", type: "ecole" }]),
        pedEcole: await clientDe(["resp_pedagogique"], [{ type: "ecole" }]),
        pedF1: await clientDe(["resp_pedagogique"], [{ type: "filiere", id_filiere: f1.id_filiere }]),
        etu: await loginAs(await createUser("etudiant")),
    };
});
afterAll(closeDatabase);
beforeEach(resetRateLimiters);

/** Corps de requête préparé à chaque appel (une création consomme un compte neuf). */
const nouveauCompte = async () => {
    const compte = await createUser("personnel");
    return { id_user: compte.id_user, specialite: "Réseaux", departement: "Informatique" };
};
const ligneImport = () => {
    importes += 1;
    return { enseignants: [{ email: `import${importes}@hestim.test`, nom: "Import", prenom: "Test", specialite: "Réseaux", departement: "Informatique" }] };
};

const autre = () => enseignantF2.id_user;

const LIGNES = [
    { ligne: "R106", titre: "liste", methode: "get", url: () => "/api/enseignants", admis: ["ens", "int", "dir", "sco", "pedF1", "pln", "sal"], refuses: ["vie", "cpt", "etu"] },
    { ligne: "R107", titre: "charges", methode: "get", url: () => "/api/enseignants/charges", admis: ["dir", "pedF1", "admin"], refuses: ["ens", "sco", "vie", "pln", "etu"] },
    { ligne: "R108", titre: "mes classes", methode: "get", url: () => "/api/enseignants/mes-classes", admis: ["ens", "int"], refuses: ["dir", "sco", "vie", "admin", "etu"] },
    { ligne: "R109", titre: "une fiche", methode: "get", url: () => `/api/enseignants/${autre()}`, admis: ["ens", "int", "dir", "sco", "pedF1"], refuses: ["vie", "cpt", "etu"] },
    { ligne: "R110", titre: "une charge", methode: "get", url: () => `/api/enseignants/${autre()}/charge`, admis: ["ens", "dir", "sco", "pedF1"], refuses: ["vie", "cpt", "etu"] },
    { ligne: "R111", titre: "compétences", methode: "get", url: () => `/api/enseignants/${autre()}/competences`, admis: ["ens", "int", "dir", "sco", "pedF1"], refuses: ["vie", "cpt", "etu"] },
    { ligne: "R112", titre: "écrire les compétences", methode: "put", url: () => `/api/enseignants/${autre()}/competences`, corps: () => ({ cours: [] }), admis: ["admin", "pedEcole"], refuses: ["pedF1", "ens", "sco", "dir"] },
    {
        ligne: "R113", titre: "disponibilité", methode: "get",
        url: () => `/api/enseignants/${autre()}/disponibilite?date=2026-10-05&id_creneau=${creneau.id_creneau}`,
        admis: ["dir", "sco", "vie", "pln", "pedF1", "int"], refuses: ["ens", "etu"],
    },
    { ligne: "R114", titre: "créer une fiche", methode: "post", url: () => "/api/enseignants", corps: nouveauCompte, admis: ["admin", "pedEcole"], refuses: ["pedF1", "sco", "dir", "ens"] },
    { ligne: "R115", titre: "mettre à jour une fiche", methode: "put", url: () => `/api/enseignants/${autre()}`, corps: () => ({ specialite: "Réseaux" }), admis: ["admin", "pedEcole"], refuses: ["pedF1", "sco", "ens"] },
    { ligne: "R116", titre: "supprimer une fiche", methode: "delete", url: (nom) => `/api/enseignants/${nom === "pedEcole" ? enseignantSupprime2.id_user : enseignantSupprime.id_user}`, admis: ["admin", "pedEcole"], refuses: ["pedF1", "sco", "dir"] },
    { ligne: "R117", titre: "importer des fiches", methode: "post", url: () => "/api/enseignants/import", corps: ligneImport, admis: ["admin", "pedEcole"], refuses: ["pedF1", "sco", "dir"] },
];

const appel = async (nom, { methode, url, corps }) => {
    const client = clients[nom];
    const adresse = url(nom);
    if (methode === "get") return client.get(adresse);
    return client.send(methode, adresse, corps ? await corps() : {});
};

describe.each(LIGNES)("$ligne — $titre", ({ ligne, methode, url, corps, admis, refuses }) => {
    const ligneCourante = { ligne, methode, url, corps };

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

test("R107 : la charge est filtrée à la portée du rôle qui donne le droit", async () => {
    const duResponsable = (await clients.pedF1.get("/api/enseignants/charges")).body.charges.map((c) => c.id_user);
    expect(duResponsable).toContain(enseignantF1.id_user);
    expect(duResponsable).not.toContain(enseignantF2.id_user);
    const deLaDirection = (await clients.dir.get("/api/enseignants/charges")).body.charges.map((c) => c.id_user);
    expect(deLaDirection).toEqual(expect.arrayContaining([enseignantF1.id_user, enseignantF2.id_user]));
});

test("R109, R110 : le titulaire garde l'accès à sa fiche et à sa charge sans le droit de lire les fiches", async () => {
    const sien = await loginAs(titulaireSansDroit);
    expect((await sien.get(`/api/enseignants/${titulaireSansDroit.id_user}`)).status).toBe(200);
    expect((await sien.get(`/api/enseignants/${titulaireSansDroit.id_user}/charge`)).status).toBe(200);
    expect((await sien.get(`/api/enseignants/${autre()}`)).status).toBe(403);
    expect((await sien.get(`/api/enseignants/${autre()}/charge`)).status).toBe(403);
});
