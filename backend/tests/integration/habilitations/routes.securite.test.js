// ADM-01, lot c1a : contre-épreuves des routes « sécurité et configuration » (annexe R148 à R153,
// R220 et R221, R222 à R234, R241 à R243). Un cas par ligne : le compte admis atteint le
// contrôleur (ou la validation), un compte d'un autre rôle reçoit 403 `DROIT_REQUIS`.
import { Filiere } from "../../../models/index.js";
import { resetRateLimiters } from "../../../middleware/rateLimiterMiddleware.js";
import { remplacerRoles } from "../../../services/habilitations/attribution.js";
import { anonymous, closeDatabase, createUser, loginAs, resetDatabase } from "../helpers/testApp.js";

let sys;
const comptes = {};
const clients = {};

/** Compte d'un rôle du personnel, avec ses portées (le rôle par défaut d'une portée reste le 4). */
const personnel = async (roles, portees = []) => {
    const compte = await createUser("enseignant");
    await remplacerRoles(sys, compte.id_user, { roles, portees });
    return compte;
};

beforeAll(async () => {
    await resetDatabase();
    sys = await createUser("admin");
    const filiere = await Filiere.create({ code_filiere: "SC1", nom_filiere: "Sécurité un", cycle: "licence" });
    comptes.dir = await personnel(["direction"]);
    comptes.plnEcole = await personnel(["resp_planification"], [{ role: "resp_planification", type: "ecole" }]);
    comptes.plnFiliere = await personnel(["resp_planification"], [{ role: "resp_planification", type: "filiere", id_filiere: filiere.id_filiere }]);
    comptes.ens = await createUser("enseignant");
    clients.sys = await loginAs(sys);
    for (const [nom, compte] of Object.entries(comptes)) clients[nom] = await loginAs(compte);
});

beforeEach(resetRateLimiters);
afterAll(closeDatabase);

/** Requête avec le jeton CSRF de la session ; le corps vide suffit, ces cas n'écrivent rien. */
const appel = (qui, methode, url) => (methode === "get" ? clients[qui].get(url) : clients[qui].send(methode, url, {}));

/** Admis : le contrôleur ou la validation répond (400, 404, 409, 410...), jamais 401 ni 403.
 *  410 : les anciennes routes d'écriture des paramètres de planning, refusées par ADM-02. */
const passe = (res) => expect([200, 201, 204, 400, 404, 409, 410]).toContain(res.status);

test("R148 et R149 : l'identité et le logo restent publics (page de connexion)", async () => {
    expect((await anonymous().get("/api/etablissement")).status).toBe(200);
    // Base neuve : aucun logo déposé, la réponse est 404 SANS_LOGO
    const logo = await anonymous().get("/api/etablissement/logo");
    expect(logo.status).toBe(404);
    expect(logo.body.code).toBe("SANS_LOGO");
});

const CAS = [
    { ligne: "R150", methode: "get", url: "/api/etablissement/configuration", admis: "dir", refuse: "ens" },
    { ligne: "R151", methode: "put", url: "/api/etablissement", admis: "sys", refuse: "dir" },
    { ligne: "R152", methode: "put", url: "/api/etablissement/logo", admis: "sys", refuse: "dir" },
    { ligne: "R153", methode: "delete", url: "/api/etablissement/logo", admis: "sys", refuse: "dir" },
    { ligne: "R220", methode: "get", url: "/api/journal-securite", admis: "sys", refuse: "dir" },
    { ligne: "R221", methode: "get", url: "/api/journal-securite/evenements", admis: "sys", refuse: "dir" },
    { ligne: "R222", methode: "get", url: "/api/moteur/gabarits", admis: "dir", refuse: "ens" },
    { ligne: "R223", methode: "get", url: "/api/moteur/contraintes", admis: "dir", refuse: "ens" },
    { ligne: "R224", methode: "get", url: "/api/moteur/contraintes/profil", admis: "dir", refuse: "ens" },
    { ligne: "R225", methode: "post", url: "/api/moteur/contraintes/verifier", admis: "plnEcole", refuse: "ens" },
    { ligne: "R226", methode: "get", url: "/api/moteur/valeurs", admis: "plnEcole", refuse: "ens" },
    { ligne: "R227", methode: "get", url: "/api/moteur/reglages", admis: "dir", refuse: "ens" },
    { ligne: "R228", methode: "get", url: "/api/moteur/versions", admis: "dir", refuse: "ens" },
    { ligne: "R229", methode: "get", url: "/api/moteur/versions/999999", admis: "plnEcole", refuse: "ens" },
    { ligne: "R231", methode: "post", url: "/api/moteur/versions/apercu", admis: "plnEcole", refuse: "ens" },
    { ligne: "R232", methode: "post", url: "/api/moteur/versions/999999/appliquer", admis: "dir", refuse: "plnEcole" },
    { ligne: "R233", methode: "post", url: "/api/moteur/versions/999999/abandonner", admis: "dir", refuse: "plnEcole" },
    { ligne: "R234", methode: "post", url: "/api/moteur/versions/999999/annuler", admis: "dir", refuse: "plnEcole" },
    { ligne: "R241", methode: "get", url: "/api/parametres-planning", admis: "plnEcole", refuse: "ens" },
    { ligne: "R242", methode: "put", url: "/api/parametres-planning/cle_de_test", admis: "dir", refuse: "plnEcole" },
    { ligne: "R243", methode: "delete", url: "/api/parametres-planning/cle_de_test", admis: "dir", refuse: "plnEcole" },
];

test.each(CAS)("$ligne $methode $url : $admis passe, $refuse reçoit 403 DROIT_REQUIS", async ({ methode, url, admis, refuse }) => {
    passe(await appel(admis, methode, url));
    const refus = await appel(refuse, methode, url);
    expect(refus.status).toBe(403);
    expect(refus.body.code).toBe("DROIT_REQUIS");
});

test("R230 : créer une version du moteur n'appartient qu'à la direction, pas au planificateur", async () => {
    const creation = await appel("dir", "post", "/api/moteur/versions");
    expect([201, 400, 409]).toContain(creation.status);
    // Le compte « admin » d'avant ADM-01 porte les huit rôles du personnel : il est aussi direction
    // (reprise du lot a), d'où le seul refus du planificateur et de l'enseignant
    for (const qui of ["plnEcole", "ens"]) {
        const refus = await appel(qui, "post", "/api/moteur/versions");
        expect(refus.status).toBe(403);
        expect(refus.body.code).toBe("DROIT_REQUIS");
    }
});

test("le responsable de planification à portée filière n'atteint pas les réglages de l'école (403, pas 404)", async () => {
    for (const qui of ["plnFiliere"]) {
        expect((await appel(qui, "get", "/api/moteur/valeurs")).status).toBe(403);
        expect((await appel(qui, "get", "/api/parametres-planning")).status).toBe(403);
        expect((await appel(qui, "post", "/api/moteur/contraintes/verifier")).status).toBe(403);
    }
});
