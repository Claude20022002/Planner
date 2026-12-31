// ADM-01, lot c1a : contre-épreuves des routes « comptes » (annexe R235 à R240, R272, R273 et
// R385 à R399). Un cas par ligne : le compte admis atteint le contrôleur (ou la validation), un
// compte d'un autre rôle reçoit 403 `DROIT_REQUIS`. Les lignes « soi » (R386, R388, R238 à R240)
// n'ont pas de rôle refusé : le refus porte sur l'objet, d'où leurs cas dédiés.
import { jest } from "@jest/globals";
import { Filiere, Notification } from "../../../models/index.js";
import { resetRateLimiters } from "../../../middleware/rateLimiterMiddleware.js";
import { remplacerRoles } from "../../../services/habilitations/attribution.js";
import { DROITS } from "../../../services/habilitations/matrice.js";
import { closeDatabase, createUser, loginAs, resetDatabase } from "../helpers/testApp.js";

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
    const filiere = await Filiere.create({ code_filiere: "CP1", nom_filiere: "Comptes un", cycle: "licence" });
    comptes.dir = await personnel(["direction"]);
    comptes.plnEcole = await personnel(["resp_planification"], [{ role: "resp_planification", type: "ecole" }]);
    comptes.plnFiliere = await personnel(["resp_planification"], [{ role: "resp_planification", type: "filiere", id_filiere: filiere.id_filiere }]);
    comptes.ens = await createUser("enseignant");
    comptes.etu = await createUser("etudiant");
    clients.sys = await loginAs(sys);
    for (const [nom, compte] of Object.entries(comptes)) clients[nom] = await loginAs(compte);
});

beforeEach(resetRateLimiters);
afterAll(closeDatabase);

/** Requête avec le jeton CSRF de la session ; le corps vide suffit, ces cas n'écrivent rien. */
const appel = (qui, methode, url) => (methode === "get" ? clients[qui].get(url) : clients[qui].send(methode, url, {}));

/** Admis : le contrôleur ou la validation répond (400, 404, 409, 410...), jamais 401 ni 403. */
const passe = (res) => expect([200, 201, 204, 400, 404, 409, 410]).toContain(res.status);

/** Ligne de l'annexe sans identifiant réel : on n'observe que le passage du droit. */
const CAS = [
    { ligne: "R385", methode: "get", url: "/api/users", admis: "sys", refuse: "dir" },
    { ligne: "R387", methode: "post", url: "/api/users", admis: "sys", refuse: "dir" },
    { ligne: "R389", methode: "delete", url: "/api/users/999999/mfa", admis: "sys", refuse: "dir" },
    { ligne: "R390", methode: "get", url: "/api/users/desactivations/apercu", admis: "sys", refuse: "ens" },
    { ligne: "R391", methode: "post", url: "/api/users/reactivations", admis: "sys", refuse: "dir" },
    { ligne: "R392", methode: "get", url: "/api/users/999999/desactivation", admis: "sys", refuse: "ens" },
    { ligne: "R393", methode: "post", url: "/api/users/999999/desactivation", admis: "sys", refuse: "dir" },
    { ligne: "R394", methode: "delete", url: "/api/users/999999/desactivation", admis: "sys", refuse: "dir" },
    { ligne: "R395", methode: "post", url: "/api/users/999999/reactivation", admis: "sys", refuse: "dir" },
    { ligne: "R396", methode: "post", url: "/api/users/999999/anonymisation", admis: "sys", refuse: "dir" },
    { ligne: "R397", methode: "post", url: "/api/users/desactivations", admis: "sys", refuse: "dir" },
    { ligne: "R398", methode: "delete", url: "/api/users/999999", admis: "sys", refuse: "dir" },
    { ligne: "R399", methode: "post", url: "/api/users/import", admis: "sys", refuse: "dir" },
];

test.each(CAS)("$ligne $methode $url : $admis passe, $refuse reçoit 403 DROIT_REQUIS", async ({ methode, url, admis, refuse }) => {
    passe(await appel(admis, methode, url));
    const refus = await appel(refuse, methode, url);
    expect(refus.status).toBe(403);
    expect(refus.body.code).toBe("DROIT_REQUIS");
});

test("aucun rôle du personnel n'entre dans les comptes, même la direction (R385 à R399)", async () => {
    for (const role of ["dir", "plnEcole", "plnFiliere", "ens"]) {
        expect((await appel(role, "get", "/api/users")).status).toBe(403);
        expect((await appel(role, "delete", `/api/users/${comptes.etu.id_user}`)).status).toBe(403);
    }
});

describe("profil : soi-même, ou administrateur système (R386, R388)", () => {
    test("chacun lit et modifie son profil (200), l'administrateur système lit celui des autres", async () => {
        expect((await appel("etu", "get", `/api/users/${comptes.etu.id_user}`)).status).toBe(200);
        expect((await appel("ens", "get", `/api/users/${comptes.ens.id_user}`)).status).toBe(200);
        const maj = await clients.etu.send("put", `/api/users/${comptes.etu.id_user}`, { telephone: "0612345604" });
        expect(maj.status).toBe(200);
        expect((await appel("sys", "get", `/api/users/${comptes.etu.id_user}`)).status).toBe(200);
    });

    test("le profil d'un autre compte : 403 DROIT_REQUIS, en lecture comme en écriture", async () => {
        for (const [qui, methode, url] of [
            ["etu", "get", `/api/users/${comptes.ens.id_user}`],
            ["etu", "put", `/api/users/${comptes.ens.id_user}`],
            ["ens", "get", `/api/users/${comptes.etu.id_user}`],
        ]) {
            const res = await appel(qui, methode, url);
            expect(res.status).toBe(403);
            expect(res.body.code).toBe("DROIT_REQUIS");
        }
    });

    test("un identifiant qui n'est pas le sien ne révèle rien : même refus que le droit manquant", async () => {
        const autre = await appel("etu", "get", "/api/users/999999");
        expect(autre.status).toBe(403);
        expect(autre.body.code).toBe("DROIT_REQUIS");
    });

    // Aujourd'hui comptes.lire et comptes.ecrire n'ont que SYS : la matrice de test donne
    // comptes.lire à l'enseignant, sans comptes.ecrire, pour que R388 exige l'écriture.
    test("R388 : comptes.lire sans comptes.ecrire reçoit 403 sur PUT du compte d'un autre", async () => {
        const lecture = jest.replaceProperty(DROITS["comptes.lire"], "roles", ["admin_systeme", "enseignant"]);
        try {
            const refus = await clients.ens.send("put", `/api/users/${comptes.etu.id_user}`, { prenom: "PrenomRefuse" });
            expect(refus.status).toBe(403);
            expect(refus.body.code).toBe("DROIT_REQUIS");
        } finally {
            lecture.restore();
        }
    });
});

describe("notifications : chacun les siennes (R235 à R240)", () => {
    test("R235 à R237 : ses listes passent, celles d'un autre compte reçoivent 403 DROIT_REQUIS", async () => {
        const miennes = `/api/notifications/user/${comptes.etu.id_user}`;
        expect((await clients.etu.get(miennes)).status).toBe(200);
        expect((await clients.etu.get(`${miennes}/non-lues`)).status).toBe(200);
        expect((await clients.etu.send("patch", `${miennes}/tout-lire`)).status).toBe(200);
        for (const qui of ["ens", "sys"]) {
            const refus = await appel(qui, "get", miennes);
            expect(refus.status).toBe(403);
            expect(refus.body.code).toBe("DROIT_REQUIS");
        }
    });

    test("R238 à R240 : la sienne se lit, se marque et se supprime ; celle d'un autre reste 404", async () => {
        const sienne = await Notification.create({ id_user: comptes.etu.id_user, titre: "Séance déplacée", message: "Lundi 9 h" });
        const chemin = `/api/notifications/${sienne.id_notification}`;
        expect((await clients.ens.get(chemin)).status).toBe(404);
        expect((await clients.ens.send("patch", `${chemin}/lire`)).status).toBe(404);
        expect((await clients.ens.send("delete", chemin)).status).toBe(404);
        expect((await clients.etu.get(chemin)).status).toBe(200);
        expect((await clients.etu.send("patch", `${chemin}/lire`)).status).toBe(200);
        expect((await clients.etu.send("delete", chemin)).status).toBe(200);
    });
});

describe("jetons push : les siens, tout compte connecté (R272, R273)", () => {
    test("un étudiant inscrit puis retire son appareil", async () => {
        const jeton = "ExponentPushToken[habilitations-c1a]";
        expect((await clients.etu.send("post", "/api/push-tokens", { token: jeton, plateforme: "android" })).status).toBe(201);
        expect((await clients.etu.send("delete", `/api/push-tokens/${encodeURIComponent(jeton)}`)).status).toBe(204);
    });
});
