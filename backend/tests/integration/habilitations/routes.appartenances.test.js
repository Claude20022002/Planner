// ADM-01, lot c2a (annexe adm-01-routes.md, lignes R27 à R31) : appartenances des étudiants aux
// groupes. Listes : scolarité, direction, vie scolaire, responsable pédagogique dans sa portée ;
// écriture : scolarité seule ; un étudiant ne lit que la sienne.
import { Filiere, Groupe } from "../../../models/index.js";
import { remplacerRoles } from "../../../services/habilitations/attribution.js";
import { closeDatabase, createUser, loginAs, resetDatabase } from "../helpers/testApp.js";

const COMPTES = {};
const CLIENTS = {};

const compte = async (cle, ancien, roles, portees = []) => {
    const user = await createUser(ancien);
    await remplacerRoles(COMPTES.admin, user.id_user, { roles, portees });
    COMPTES[cle] = user;
};

const appel = async (cle, methode, chemin, corps) => {
    CLIENTS[cle] ??= await loginAs(COMPTES[cle]);
    const client = CLIENTS[cle];
    // Toute écriture passe par send() : sans l'en-tête X-CSRF-Token, elle serait refusée (403)
    return corps === undefined && ["get", "head"].includes(methode) ? client.agent[methode](chemin) : client.send(methode, chemin, corps);
};

let f1;
let f2;
let groupeA;
let groupeB;

beforeAll(async () => {
    await resetDatabase();
    COMPTES.admin = await createUser("admin");
    await compte("sco", "enseignant", ["scolarite"]);
    await compte("vie", "enseignant", ["vie_scolaire"]);
    await compte("dir", "enseignant", ["direction"]);
    await compte("ens", "enseignant", ["enseignant"]);
    await compte("cpt", "enseignant", ["comptabilite"]);

    f1 = await Filiere.create({ code_filiere: "AP1", nom_filiere: "Appartenance un", cycle: "licence" });
    f2 = await Filiere.create({ code_filiere: "AP2", nom_filiere: "Appartenance deux", cycle: "master" });
    await compte("pedF1", "enseignant", ["resp_pedagogique"], [{ role: "resp_pedagogique", type: "filiere", id_filiere: f1.id_filiere }]);
    await compte("pedScolarite", "enseignant", ["resp_pedagogique", "scolarite"], [
        { role: "resp_pedagogique", type: "filiere", id_filiere: f1.id_filiere },
    ]);
    groupeB = await Groupe.create({ nom_groupe: "AP2-M1", niveau: "M1", effectif: 20, annee_scolaire: "2026-2027", id_filiere: f2.id_filiere });
    groupeA = await Groupe.create({ nom_groupe: "AP1-L3", niveau: "L3", effectif: 20, annee_scolaire: "2026-2027", id_filiere: f1.id_filiere });
    COMPTES.etu = await createUser("etudiant");
    COMPTES.etu2 = await createUser("etudiant");
    for (const [cle, groupe] of [["etu", groupeA], ["etu2", groupeB]]) {
        const res = await appel("sco", "post", "/api/appartenances", { id_user_etudiant: COMPTES[cle].id_user, id_groupe: groupe.id_groupe });
        if (res.status >= 400) throw new Error(`Jeu d'essai : appartenance de ${cle} refusée (${res.status})`);
    }
});

afterAll(async () => {
    await closeDatabase();
});

test("R27 : la liste des appartenances est réservée au personnel qui la gère et filtrée à la portée du rôle 4", async () => {
    for (const cle of ["sco", "dir", "vie"]) {
        const res = await appel(cle, "get", "/api/appartenances");
        expect(res.status).toBe(200);
        expect(res.body).toHaveLength(2);
    }
    // Le rôle 4 ne reçoit que les appartenances des groupes de sa filière
    const filtree = await appel("pedF1", "get", "/api/appartenances");
    expect(filtree.status).toBe(200);
    expect(filtree.body).toHaveLength(1);
    expect(filtree.body[0].groupe.id_groupe).toBe(groupeA.id_groupe);
    for (const cle of ["ens", "cpt", "etu"]) {
        const refus = await appel(cle, "get", "/api/appartenances");
        expect(refus.status).toBe(403);
        expect(refus.body.code).toBe("DROIT_REQUIS");
    }
});

test("R28 et R29 : l'écriture des appartenances est réservée à la scolarité", async () => {
    const ajout = await appel("sco", "post", "/api/appartenances", { id_user_etudiant: COMPTES.etu.id_user, id_groupe: groupeB.id_groupe });
    expect(ajout.status).toBe(201);
    const refus = await appel("pedF1", "post", "/api/appartenances", { id_user_etudiant: COMPTES.etu.id_user, id_groupe: groupeA.id_groupe });
    expect(refus.status).toBe(403);
    expect(refus.body.code).toBe("DROIT_REQUIS");
    expect((await appel("sco", "delete", `/api/appartenances/etudiant/${COMPTES.etu.id_user}/groupe/${groupeB.id_groupe}`)).status).toBe(200);
    expect((await appel("vie", "delete", `/api/appartenances/etudiant/${COMPTES.etu2.id_user}/groupe/${groupeB.id_groupe}`)).status).toBe(403);
});

test("R30 : l'étudiant lit la sienne, jamais celle d'un autre ; le personnel lit, le rôle 4 dans sa portée", async () => {
    expect((await appel("etu", "get", `/api/appartenances/etudiant/${COMPTES.etu.id_user}`)).status).toBe(200);
    expect((await appel("etu", "get", `/api/appartenances/etudiant/${COMPTES.etu2.id_user}`)).status).toBe(403);
    expect((await appel("sco", "get", `/api/appartenances/etudiant/${COMPTES.etu2.id_user}`)).status).toBe(200);
    // L'annexe admet aussi l'enseignant et l'intervenant (ils suivent les élèves par l'espace de cours)
    expect((await appel("ens", "get", `/api/appartenances/etudiant/${COMPTES.etu2.id_user}`)).status).toBe(200);
    // Le rôle 4 est marqué PED* : il ne lit que les étudiants dont un groupe est dans sa portée
    expect((await appel("pedF1", "get", `/api/appartenances/etudiant/${COMPTES.etu.id_user}`)).status).toBe(200);
    const dehors = await appel("pedF1", "get", `/api/appartenances/etudiant/${COMPTES.etu2.id_user}`);
    const absent = await appel("pedF1", "get", "/api/appartenances/etudiant/999999");
    expect(dehors.status).toBe(404);
    expect(dehors.body).toEqual(absent.body);
    // Un compte hors de la ligne R30 (comptabilité) est refusé avant toute lecture
    expect((await appel("cpt", "get", `/api/appartenances/etudiant/${COMPTES.etu.id_user}`)).status).toBe(403);
});

test("R30 : le rôle 4 reçoit l'appartenance dans sa portée parmi les deux groupes de l'étudiant", async () => {
    const id = COMPTES.etu2.id_user;
    const ajout = await appel("sco", "post", "/api/appartenances", { id_user_etudiant: id, id_groupe: groupeA.id_groupe });
    expect(ajout.status).toBe(201);
    try {
        const reponse = await appel("pedF1", "get", `/api/appartenances/etudiant/${id}`);
        expect(reponse.status).toBe(200);
        // Le groupe hors portée a l'identifiant le plus bas pour cet étudiant.
        expect(reponse.body.groupe.id_groupe).toBe(groupeA.id_groupe);
    } finally {
        await appel("sco", "delete", `/api/appartenances/etudiant/${id}/groupe/${groupeA.id_groupe}`);
    }
});

test("R30 : un rôle cumulé de scolarité permet la lecture en dehors de la portée du rôle 4", async () => {
    const reponse = await appel("pedScolarite", "get", `/api/appartenances/etudiant/${COMPTES.etu2.id_user}`);
    expect(reponse.status).toBe(200);
    expect(reponse.body.groupe.id_groupe).toBe(groupeB.id_groupe);
});

test("R31 : les étudiants d'un groupe — lecture du personnel, 404 hors portée du rôle 4", async () => {
    for (const cle of ["sco", "dir", "vie"]) {
        expect((await appel(cle, "get", `/api/appartenances/groupe/${groupeA.id_groupe}`)).status).toBe(200);
    }
    expect((await appel("pedF1", "get", `/api/appartenances/groupe/${groupeA.id_groupe}`)).status).toBe(200);
    const dehors = await appel("pedF1", "get", `/api/appartenances/groupe/${groupeB.id_groupe}`);
    const absent = await appel("pedF1", "get", "/api/appartenances/groupe/999999");
    expect(dehors.status).toBe(404);
    expect(dehors.body).toEqual(absent.body);
    const refus = await appel("ens", "get", `/api/appartenances/groupe/${groupeA.id_groupe}`);
    expect(refus.status).toBe(403);
    expect(refus.body.code).toBe("DROIT_REQUIS");
});
