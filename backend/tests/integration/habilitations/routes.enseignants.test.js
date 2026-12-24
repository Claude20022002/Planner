// ADM-01, lot c2c (annexe R106 à R117) : chaque route des fiches d'enseignants exige un droit nommé,
// jamais un rôle écrit en dur. Deux contre-épreuves par ligne : les rôles que le droit admet passent,
// ceux qui ne l'ont pas reçoivent 403 DROIT_REQUIS ; R107 et R113 vérifient les portées.
// Les rôles viennent de services/habilitations/attribution.js : la base
// décide, relue à chaque requête (jamais le jeton).
import { closeDatabase, createUser, loginAs, resetDatabase } from "../helpers/testApp.js";
import { resetRateLimiters } from "../../../middleware/rateLimiterMiddleware.js";
import { AnneeUniversitaire, Cours, CoursComposante, Creneau, Enseignant, Enseignement, EnseignementEnseignant, Filiere, Groupe, Periode, Users } from "../../../models/index.js";
import { remplacerRoles } from "../../../services/habilitations/attribution.js";

let admin;
let clients;
let creneau;
let enseignantF1;
let enseignantF2;
let enseignantSupprime;
let enseignantSupprime2;
let titulaireSansDroit;
let enseignantAnneePrecedente;
let anneePrecedente;
let groupeF1;
let groupeF2;
let importes = 0;

/** Compte du personnel portant ces rôles (et ces portées), sans fiche enseignant. */
const fiche = async (roles, portees = [], extra = {}) => {
    const compte = await createUser("personnel");
    await remplacerRoles(admin, compte.id_user, { roles, portees, ...extra });
    return compte;
};

const clientDe = async (roles, portees = [], extra = {}) => loginAs(await fiche(roles, portees, extra));

/** Un service (enseignement × enseignant) sur un module de la filière : ce qui situe un enseignant. */
const service = async (idUser, groupe, periode, heures) => {
    const module = await Cours.create({
        code_cours: `M-${groupe.id_filiere}-${idUser}-${periode.id_periode}`, nom_cours: "Module", niveau: groupe.niveau,
        volume_horaire: heures, type_cours: "CM", semestre: "S1", id_filiere: groupe.id_filiere,
    });
    const composante = await CoursComposante.create({ id_cours: module.id_cours, type: "CM", volume_heures: heures });
    const enseignement = await Enseignement.create({
        id_composante: composante.id_composante, id_periode: periode.id_periode, heures_prevues: heures,
    });
    await enseignement.setGroupes([groupe.id_groupe]);
    await EnseignementEnseignant.create({
        id_enseignement: enseignement.id_enseignement, id_user: idUser, role: "principal", statut_service: "accepte",
    });
};

const creerPeriode = async (debut, active) => {
    const dates = { date_debut: `${debut}-09-01`, date_fin: `${debut + 1}-01-31` };
    const annee = await AnneeUniversitaire.create({ libelle: `${debut}-${debut + 1}`, ...dates, active });
    return Periode.create({ id_annee: annee.id_annee, code: "S1", ...dates, nb_semaines: 16 });
};

beforeAll(async () => {
    await resetDatabase();
    admin = await createUser("admin");
    enseignantF1 = await createUser("enseignant");
    enseignantF2 = await createUser("enseignant");
    enseignantAnneePrecedente = await createUser("enseignant");
    enseignantSupprime = await createUser("enseignant");
    enseignantSupprime2 = await createUser("enseignant");
    creneau = await Creneau.create({ jour_semaine: "lundi", heure_debut: "09:00:00", heure_fin: "10:45:00", duree_minutes: 105, rang: 1 });
    const f1 = await Filiere.create({ code_filiere: "EN1", nom_filiere: "Enseignants un", cycle: "licence" });
    const f2 = await Filiere.create({ code_filiere: "EN2", nom_filiere: "Enseignants deux", cycle: "master" });
    const commun = { niveau: "M1", effectif: 10, annee_scolaire: "2026-2027" };
    groupeF1 = await Groupe.create({ ...commun, nom_groupe: "EN1-M1", id_filiere: f1.id_filiere });
    groupeF2 = await Groupe.create({ ...commun, nom_groupe: "EN2-M1", id_filiere: f2.id_filiere });
    const presente = await creerPeriode(2026, true);
    const precedente = await creerPeriode(2025, false);
    anneePrecedente = precedente.id_annee;
    await service(enseignantF1.id_user, groupeF1, presente, 21);
    await service(enseignantF1.id_user, groupeF2, presente, 15);
    await service(enseignantF1.id_user, groupeF1, precedente, 30);
    await service(enseignantF2.id_user, groupeF2, presente, 12);
    await service(enseignantAnneePrecedente.id_user, groupeF1, precedente, 18);
    const intervenantF1 = await fiche(["intervenant"]);
    const intervenantF2 = await fiche(["intervenant"]);
    await service(intervenantF1.id_user, groupeF1, presente, 12);
    await service(intervenantF2.id_user, groupeF2, presente, 12);

    // Un enseignant passé comptable : sa fiche existe, il n'a plus le droit de lire les fiches
    titulaireSansDroit = await createUser("enseignant");
    await remplacerRoles(admin, titulaireSansDroit.id_user, { roles: ["comptabilite"] });

    clients = {
        admin: await loginAs(admin),
        ens: await loginAs(enseignantF1),
        int: await loginAs(intervenantF1),
        intF2: await loginAs(intervenantF2),
        dir: await clientDe(["direction"]),
        sco: await clientDe(["scolarite"]),
        vie: await clientDe(["vie_scolaire"]),
        cpt: await clientDe(["comptabilite"]),
        sal: await clientDe(["resp_salles"]),
        pln: await clientDe(["resp_planification"], [{ role: "resp_planification", type: "ecole" }]),
        plnF1: await clientDe(["resp_planification"], [{ role: "resp_planification", type: "filiere", id_filiere: f1.id_filiere }]),
        pedEcole: await clientDe(["resp_pedagogique"], [{ type: "ecole" }]),
        pedF1: await clientDe(["resp_pedagogique"], [{ type: "filiere", id_filiere: f1.id_filiere }]),
        obs: await clientDe(["observateur"], [{ role: "observateur", type: "ecole" }], { fin_le: "2027-06-30" }),
        etu: await loginAs(await createUser("etudiant")),
    };
});
afterAll(closeDatabase);
beforeEach(resetRateLimiters);

/** Corps de requête préparé à chaque appel (une création consomme un compte neuf). */
const nouveauCompte = async () => {
    const compte = await fiche(["enseignant"]);
    return { id_user: compte.id_user, specialite: "Réseaux", departement: "Informatique" };
};
const ligneImport = () => {
    importes += 1;
    return { enseignants: [{ email: `import${importes}@hestim.test`, nom: "Import", prenom: "Test", specialite: "Réseaux", departement: "Informatique" }] };
};

const autre = () => enseignantF2.id_user;
const disponibilite = (id) => `/api/enseignants/${id}/disponibilite?date=2026-10-05&id_creneau=${creneau.id_creneau}`;

const LIGNES = [
    { ligne: "R106", titre: "liste", methode: "get", url: () => "/api/enseignants", admis: ["ens", "int", "dir", "sco", "pedF1", "pln", "sal"], refuses: ["vie", "cpt", "etu"] },
    { ligne: "R107", titre: "charges", methode: "get", url: () => "/api/enseignants/charges", admis: ["dir", "pedF1", "admin"], refuses: ["ens", "sco", "vie", "pln", "etu"] },
    { ligne: "R108", titre: "mes classes", methode: "get", url: () => "/api/enseignants/mes-classes", admis: ["ens", "int"], refuses: ["dir", "sco", "vie", "admin", "etu"] },
    { ligne: "R109", titre: "une fiche", methode: "get", url: () => `/api/enseignants/${autre()}`, admis: ["dir", "sco", "pedF1"], refuses: ["ens", "int", "pln", "sal", "vie", "cpt", "etu"] },
    { ligne: "R110", titre: "une charge", methode: "get", url: () => `/api/enseignants/${autre()}/charge`, admis: ["dir", "sco", "pedF1"], refuses: ["ens", "int", "pln", "sal", "vie", "cpt", "etu"] },
    { ligne: "R111", titre: "compétences", methode: "get", url: () => `/api/enseignants/${autre()}/competences`, admis: ["ens", "dir", "pedF1"], refuses: ["sco", "int", "pln", "sal", "vie", "cpt", "etu"] },
    { ligne: "R112", titre: "écrire les compétences", methode: "put", url: () => `/api/enseignants/${autre()}/competences`, corps: () => ({ cours: [] }), admis: ["admin", "pedEcole"], refuses: ["pedF1", "ens", "sco", "dir"] },
    {
        ligne: "R113", titre: "disponibilité", methode: "get",
        url: () => disponibilite(enseignantF1.id_user),
        admis: ["pln", "plnF1", "pedF1"], refuses: ["dir", "sco", "int", "sal", "vie", "obs", "ens", "etu"],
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

test("R107 : seules les heures et les fiches de la portée dans l'année demandée sont comptées", async () => {
    const url = "/api/enseignants/charges";
    const active = await clients.pedF1.get(url);
    expect(active.status).toBe(200);
    expect(active.body.charges).toEqual([expect.objectContaining({ id_user: enseignantF1.id_user, heures_prevues: 21 })]);

    const precedente = await clients.pedF1.get(`${url}?id_annee=${anneePrecedente}`);
    expect(precedente.status).toBe(200);
    expect(precedente.body.charges).toHaveLength(2);
    expect(precedente.body.charges).toEqual(expect.arrayContaining([
        expect.objectContaining({ id_user: enseignantF1.id_user, heures_prevues: 30 }),
        expect.objectContaining({ id_user: enseignantAnneePrecedente.id_user, heures_prevues: 18 }),
    ]));

    const direction = await clients.dir.get(url);
    expect(direction.body.charges).toEqual(expect.arrayContaining([
        expect.objectContaining({ id_user: enseignantF1.id_user, heures_prevues: 36 }),
        expect.objectContaining({ id_user: enseignantF2.id_user, heures_prevues: 12 }),
        expect.objectContaining({ id_user: enseignantAnneePrecedente.id_user, heures_prevues: 0 }),
    ]));
    const pedEcole = await clients.pedEcole.get(url);
    expect(pedEcole.status).toBe(200);
    expect(pedEcole.body.charges.map((charge) => charge.id_user).sort()).toEqual([enseignantF1.id_user, enseignantF2.id_user].sort());
});

test("R108 : deux intervenants voient chacun leur classe", async () => {
    for (const [client, groupe] of [[clients.int, groupeF1], [clients.intF2, groupeF2]]) {
        const res = await client.get("/api/enseignants/mes-classes");
        expect(res.status).toBe(200);
        expect(res.body.map((classe) => classe.id_groupe)).toEqual([groupe.id_groupe]);
    }
});

test("R113 : les responsables à portée filière reçoivent 404 sans service couvert", async () => {
    for (const client of [clients.pedF1, clients.plnF1]) {
        const horsPortee = await client.get(disponibilite(enseignantF2.id_user));
        expect(horsPortee.status).toBe(404);
        expect((await client.get(disponibilite(enseignantF1.id_user))).status).toBe(200);
    }
});

test("R114 : un compte sans le rôle enseignant ne reçoit pas de fiche", async () => {
    const compte = await createUser("personnel");
    const res = await clients.pedEcole.send("post", "/api/enseignants", {
        id_user: compte.id_user, specialite: "Réseaux", departement: "Informatique",
    });
    expect(res.status).toBe(409);
    expect(res.body.code).toBe("role_enseignant_requis");
    expect(await Enseignant.findByPk(compte.id_user)).toBeNull();
});

test("R117 : l'import ne convertit pas un compte existant", async () => {
    const compte = await createUser("etudiant");
    const { enseignants } = ligneImport();
    enseignants[0].email = compte.email;
    const res = await clients.pedEcole.send("post", "/api/enseignants/import", { enseignants });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ successCount: 0, errorCount: 1 });
    expect((await Users.findByPk(compte.id_user)).role).toBe("etudiant");
    expect(await Enseignant.findByPk(compte.id_user)).toBeNull();
});

test("R109, R110 : le titulaire garde l'accès à sa fiche et à sa charge sans le droit de lire les fiches", async () => {
    const sien = await loginAs(titulaireSansDroit);
    expect((await sien.get(`/api/enseignants/${titulaireSansDroit.id_user}`)).status).toBe(200);
    expect((await sien.get(`/api/enseignants/${titulaireSansDroit.id_user}/charge`)).status).toBe(200);
    expect((await sien.get(`/api/enseignants/${autre()}`)).status).toBe(403);
    expect((await sien.get(`/api/enseignants/${autre()}/charge`)).status).toBe(403);
    expect((await sien.get("/api/enseignants/invalide")).status).toBe(400);
    expect((await sien.get("/api/enseignants/invalide/charge")).status).toBe(400);
});
