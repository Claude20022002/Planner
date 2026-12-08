// ADM-01, lot c3a (séances, salles, examens) : les 62 lignes de l'annexe R52 à R59, R72 à R84,
// R161 à R166, R167 à R178, R201 à R208, R295 à R301 et R302 à R309, une ligne = un cas.
// Trois contrôles par ligne : le rôle admis passe la garde, un rôle qui n'a pas le droit reçoit 403
// `DROIT_REQUIS`, et — quand le droit n'existe que dans la portée école — un responsable de
// planification à portée filière reçoit le même 403 (la matrice tranche, pas la route).
// Les routes à objet n'ont pas de portée à résoudre (aucun exigerPortee dans ces familles) : le
// troisième contrôle est donc la portée du droit, jamais un 404.
import request from "supertest";
import app from "../../../app.js";
import { Filiere } from "../../../models/index.js";
import { remplacerRoles } from "../../../services/habilitations/attribution.js";
import { anonymous, closeDatabase, createUser, loginAs, resetDatabase } from "../helpers/testApp.js";

let admin;
let filiere;

/** Comptes d'essai : un rôle, ses portées, sa date de fin. `creer` = valeur de Users.role. */
const COMPTES = {
    admin: { creer: "admin" },
    ens: { creer: "enseignant" },
    etu: { creer: "etudiant" },
    dir: { role: "direction" },
    sco: { role: "scolarite" },
    sal: { role: "resp_salles" },
    cpt: { role: "comptabilite" },
    vie: { role: "vie_scolaire" },
    int: { role: "intervenant" },
    obs: { role: "observateur", portees: [{ type: "ecole" }], fin_le: "2027-06-30 00:00:00" },
    pedEcole: { role: "resp_pedagogique", portees: [{ type: "ecole" }] },
    plnEcole: { role: "resp_planification", portees: [{ type: "ecole" }] },
    plnFiliere: { role: "resp_planification", portees: [{ type: "filiere" }] },
};

const clients = new Map();

/** Connexion d'un compte d'essai, construite une fois (le limiteur de connexion compte 20 essais). */
const client = async (nom) => {
    if (!clients.has(nom)) clients.set(nom, construire(nom));
    return clients.get(nom);
};

const construire = async (nom) => {
    const def = COMPTES[nom];
    if (!def) throw new Error(`Compte d'essai inconnu : ${nom}`);
    const compte = await createUser(def.creer ?? "enseignant");
    if (def.role) {
        const portees = (def.portees ?? []).map((p) => ({ role: def.role, ...p, ...(p.type === "filiere" ? { id_filiere: filiere.id_filiere } : {}) }));
        await remplacerRoles(admin, compte.id_user, { roles: [def.role], portees, fin_le: def.fin_le ?? null });
    }
    return loginAs(compte);
};

/** Une requête signée (cookie de session + jeton CSRF) avec le compte d'essai. */
const appel = async (nom, methode, chemin) => (await client(nom)).send(methode, chemin);

/**
 * Une ligne de l'annexe : [ligne, méthode, chemin, rôle admis, rôle refusé, rôle hors portée].
 * `horsPortee` n'est renseigné que si le droit n'est ouvert qu'à la portée école. Le refusé peut
 * être « anonyme » : la ligne est alors ouverte à tout compte connecté (401 sans session).
 */
const LIGNES = [
    ["R52", "get", "/api/conflits", "dir", "ens", "plnFiliere"],
    ["R53", "get", "/api/conflits/non-resolus/liste", "plnEcole", "sco"],
    ["R54", "get", "/api/conflits/1", "pedEcole", "vie", "plnFiliere"],
    ["R55", "post", "/api/conflits", "plnEcole", "dir", "plnFiliere"],
    ["R56", "put", "/api/conflits/1", "plnEcole", "pedEcole"],
    ["R57", "delete", "/api/conflits/1", "plnEcole", "sal"],
    ["R58", "post", "/api/conflits/1/affectation/1", "plnEcole", "sco"],
    ["R59", "delete", "/api/conflits/1/affectation/1", "plnEcole", "ens"],

    ["R72", "get", "/api/demandes-report", "sco", "ens", "plnFiliere"],
    ["R74", "get", "/api/demandes-report/statut/en_attente", "plnEcole", "int", "plnFiliere"],
    ["R75", "post", "/api/demandes-report/propositions", "ens", "dir", "plnFiliere"],
    ["R76", "get", "/api/demandes-report/1/propositions", "sco", "ens", "plnFiliere"],
    ["R78", "post", "/api/demandes-report", "ens", "obs", "plnFiliere"],
    ["R79", "put", "/api/demandes-report/1", "ens", "vie", "plnFiliere"],
    ["R80", "delete", "/api/demandes-report/1", "sco", "cpt", "plnFiliere"],
    ["R81", "patch", "/api/demandes-report/1/traiter", "plnEcole", "ens", "plnFiliere"],
    ["R82", "patch", "/api/demandes-report/1/confirmer", "ens", "dir", "plnFiliere"],
    ["R83", "patch", "/api/demandes-report/1/plus-tard", "sco", "int", "plnFiliere"],
    ["R84", "patch", "/api/demandes-report/1/reprogrammer", "plnEcole", "sal", "plnFiliere"],

    ["R161", "get", "/api/evenements", "ens", "anonyme"],
    ["R162", "get", "/api/evenements/1", "etu", "anonyme"],
    ["R163", "post", "/api/evenements", "plnEcole", "dir", "plnFiliere"],
    ["R164", "put", "/api/evenements/1", "plnEcole", "sco", "plnFiliere"],
    ["R165", "patch", "/api/evenements/1/confirmer", "plnEcole", "sal", "plnFiliere"],
    ["R166", "delete", "/api/evenements/1", "plnEcole", "ens", "plnFiliere"],

    ["R167", "get", "/api/examens/mes-surveillances", "vie", "ens"],
    ["R168", "get", "/api/examens/mes-examens", "etu", "ens"],
    ["R169", "get", "/api/examens/surveillances/charge", "sco", "ens", "plnFiliere"],
    ["R170", "get", "/api/examens", "dir", "sal", "plnFiliere"],
    ["R171", "post", "/api/examens/verifier", "plnEcole", "sco", "plnFiliere"],
    ["R172", "post", "/api/examens", "plnEcole", "dir", "plnFiliere"],
    ["R173", "get", "/api/examens/1", "int", "vie", "plnFiliere"],
    ["R174", "put", "/api/examens/1", "plnEcole", "ens", "plnFiliere"],
    ["R175", "delete", "/api/examens/1", "plnEcole", "sco", "plnFiliere"],
    ["R176", "post", "/api/examens/1/surveillants/auto", "plnEcole", "sal", "plnFiliere"],
    ["R177", "put", "/api/examens/1/surveillants", "plnEcole", "dir", "plnFiliere"],
    ["R178", "patch", "/api/examens/1/publier", "plnEcole", "int", "plnFiliere"],

    ["R201", "post", "/api/imprevus/assistant/seances", "ens", "dir"],
    ["R202", "post", "/api/imprevus/assistant/reservations", "sal", "ens"],
    ["R203", "post", "/api/imprevus/absences", "ens", "etu"],
    ["R204", "get", "/api/imprevus/seances/1/remplacants", "sco", "ens", "plnFiliere"],
    ["R205", "post", "/api/imprevus/seances/1/remplacer", "plnEcole", "sal", "plnFiliere"],
    ["R206", "post", "/api/imprevus/salles/1/reloger", "sco", "vie", "plnFiliere"],
    ["R207", "get", "/api/imprevus/jour/2027-01-04", "plnEcole", "dir", "plnFiliere"],
    ["R208", "post", "/api/imprevus/jour/2027-01-04/annuler", "sco", "ens", "plnFiliere"],

    ["R295", "get", "/api/reservations", "dir", "ens"],
    ["R296", "get", "/api/reservations/1", "plnEcole", "sco"],
    ["R297", "post", "/api/reservations/verifier", "sal", "dir"],
    ["R298", "post", "/api/reservations", "sal", "ens"],
    ["R299", "patch", "/api/reservations/1/valider", "sal", "sco"],
    ["R300", "patch", "/api/reservations/1/refuser", "sal", "dir"],
    ["R301", "patch", "/api/reservations/1/annuler", "sal", "vie"],

    ["R302", "get", "/api/salles", "ens", "anonyme"],
    ["R303", "get", "/api/salles/referentiel", "etu", "anonyme"],
    ["R304", "get", "/api/salles/disponibles/liste", "int", "anonyme"],
    ["R305", "post", "/api/salles/import", "sal", "sco"],
    ["R306", "get", "/api/salles/1", "etu", "anonyme"],
    ["R307", "post", "/api/salles", "sal", "dir"],
    ["R308", "put", "/api/salles/1", "sal", "ens"],
    ["R309", "delete", "/api/salles/1", "sal", "vie"],
];

beforeAll(async () => {
    await resetDatabase();
    admin = await createUser("admin");
    filiere = await Filiere.create({ code_filiere: "SS1", nom_filiere: "Séances et salles", cycle: "licence" });
});

afterAll(async () => {
    await closeDatabase();
});

describe.each(LIGNES)("%s %s %s", (ligne, methode, chemin, admis, refuse, horsPortee) => {
    test(`${admis} passe la garde`, async () => {
        const res = await appel(admis, methode, chemin);
        expect(res.status).not.toBe(401);
        expect(res.body?.code).not.toBe("DROIT_REQUIS");
    });

    test(refuse === "anonyme" ? "sans connexion : 401" : `${refuse} : 403 DROIT_REQUIS`, async () => {
        const res = refuse === "anonyme" ? await anonymous()[methode](chemin) : await appel(refuse, methode, chemin);
        expect(res.status).toBe(refuse === "anonyme" ? 401 : 403);
        // R168 garde l'ancien rôle du compte (requireRole) : refus sans code de droit
        if (refuse !== "anonyme" && ligne !== "R168") expect(res.body.code).toBe("DROIT_REQUIS");
    });

    if (horsPortee) {
        test(`portée filière : 403 comme un droit absent`, async () => {
            const res = await appel(horsPortee, methode, chemin);
            expect(res.status).toBe(403);
            expect(res.body.code).toBe("DROIT_REQUIS");
        });
    }
});

test("R73 : l'enseignant lit ses demandes, pas celles d'un autre ; le secrétariat lit tout", async () => {
    const enseignant = await createUser("enseignant");
    const autre = await createUser("enseignant");
    const soi = await appel("ens", "get", `/api/demandes-report/enseignant/${(await client("ens")).user.id_user}`);
    expect(soi.status).toBe(200);
    const sien = await appel("ens", "get", `/api/demandes-report/enseignant/${enseignant.id_user}`);
    expect(sien.status).toBe(403);
    expect(sien.body.code).toBe("DROIT_REQUIS");
    expect((await appel("sco", "get", `/api/demandes-report/enseignant/${autre.id_user}`)).status).toBe(200);
});

test("R77 : route ouverte à tout compte connecté, 404 quand la demande n'existe pas", async () => {
    expect((await appel("ens", "get", "/api/demandes-report/1")).status).toBe(404);
    expect((await appel("vie", "get", "/api/demandes-report/1")).status).toBe(404);
});

test("le compte admin d'avant ADM-01 passe les 62 lignes (non-régression du lot b)", async () => {
    const ancien = await client("admin");
    for (const [ligne, methode, chemin] of LIGNES) {
        const res = await ancien.send(methode, chemin);
        expect({ ligne, code: res.body?.code ?? null }).not.toEqual({ ligne, code: "DROIT_REQUIS" });
    }
});

test("les rôles sont relus à chaque requête : un retrait prend effet sans nouvelle connexion", async () => {
    const compte = await createUser("enseignant");
    await remplacerRoles(admin, compte.id_user, { roles: ["resp_planification"], portees: [{ role: "resp_planification", type: "ecole" }] });
    const { accessCookie } = await loginAs(compte);
    expect((await request(app).get("/api/conflits").set("Cookie", accessCookie)).status).toBe(200);
    await remplacerRoles(admin, compte.id_user, { roles: ["enseignant"] });
    expect((await request(app).get("/api/conflits").set("Cookie", accessCookie)).status).toBe(403);
});
