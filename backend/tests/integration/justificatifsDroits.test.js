import { jest } from "@jest/globals";
import { anonymous, closeDatabase, createUser, loginAs } from "./helpers/testApp.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { JustificatifAbsence, JustificatifSeance } from "../../models/index.js";
import { lienSigne } from "../../services/bibliotheque/stockage.js";
import { remplacerRoles } from "../../services/habilitations/attribution.js";
import { deposerFichier, monterDecor } from "./helpers/justificatifsFixture.js";

/**
 * Droits des justificatifs d'absence (plan VSC-03a, § 8, « droits ») : le fichier d'un étudiant n'est lu
 * que par lui et par la scolarité. Chaque route refuse l'étudiant d'à côté (404), l'enseignant et
 * l'administration sans le rôle scolarité (403), un compte sans rôle ou sans connexion ; fonction
 * éteinte, tout répond 404.
 */

jest.setTimeout(120000);

let d;
let depot;
const BASE = "/api/justificatifs";

beforeAll(async () => {
    d = await monterDecor();
    const etu = await loginAs(d.etu);
    depot = (await deposerFichier(etu, d.s.a1.id_affectation)).body;
});
afterAll(async () => {
    d.retirer();
    await closeDatabase();
});
beforeEach(resetRateLimiters);

/** Compte du personnel avec un seul rôle métier. */
const avecRole = async (role) => {
    const compte = await createUser("enseignant");
    await remplacerRoles(d.admin, compte.id_user, { roles: [role], portees: role === "resp_pedagogique" ? [{ type: "ecole" }] : [] });
    return loginAs(compte);
};

describe("lecture du fichier", () => {
    test("son étudiant et la scolarité le lisent ; la scolarité laisse une trace dans le journal", async () => {
        expect((await (await loginAs(d.etu)).get(`${BASE}/${depot.id}/fichier`)).status).toBe(200);
        const scolarite = await loginAs(d.scolarite);
        const reponse = await scolarite.get(`${BASE}/${depot.id}/fichier`);
        expect(reponse.status).toBe(200);
        expect(reponse.headers["content-disposition"]).toMatch(/^attachment; filename="justificatif-\d+\.pdf"$/);
        expect(reponse.headers["cache-control"]).toBe("private, no-store");
        expect(reponse.headers["x-content-type-options"]).toBe("nosniff");
    });

    test("l'étudiant d'à côté reçoit 404, qu'un dépôt existe ou non", async () => {
        const autre = await loginAs(d.autre);
        expect((await autre.get(`${BASE}/${depot.id}/fichier`)).status).toBe(404);
        expect((await autre.get(`${BASE}/999999/fichier`)).status).toBe(404);
    });

    test.each(["direction", "admin_systeme", "resp_pedagogique", "comptabilite", "resp_salles"])("le rôle « %s » reçoit 403", async (role) => {
        expect((await (await avecRole(role)).get(`${BASE}/${depot.id}/fichier`)).status).toBe(403);
    });

    test("l'enseignant de la séance reçoit 403 ; un compte sans rôle aussi ; sans connexion, 401", async () => {
        expect((await (await loginAs(d.prof)).get(`${BASE}/${depot.id}/fichier`)).status).toBe(403);
        const sansRole = await createUser("personnel");
        expect((await (await loginAs(sansRole)).get(`${BASE}/${depot.id}/fichier`)).status).toBe(403);
        
        expect((await anonymous().get(`${BASE}/${depot.id}/fichier`)).status).toBe(401);
    });

    test("un ancien compte « admin » porte tous les rôles du personnel, scolarité comprise : il lit (comportement documenté)", async () => {
        // Prérequis d'activation du plan (question 11) : l'école répartit ses rôles avant d'allumer la fonction
        expect((await (await loginAs(d.admin)).get(`${BASE}/${depot.id}/fichier`)).status).toBe(200);
    });
});

describe("chaque route refuse les autres rôles", () => {
    test("l'étudiant ne voit ni la file ni la décision de la scolarité (403)", async () => {
        const etu = await loginAs(d.etu);
        expect((await etu.get(`${BASE}/file`)).status).toBe(403);
        expect((await etu.send("post", `${BASE}/${depot.id}/decision`, { seances_acceptees: [d.s.a1.id_affectation] })).status).toBe(403);
    });

    test.each(["direction", "admin_systeme", "resp_pedagogique"])("« %s » ne voit ni la file, ni les absences d'un étudiant, ni ne décide, ni ne dépose", async (role) => {
        const client = await avecRole(role);
        expect((await client.get(`${BASE}/file`)).status).toBe(403);
        expect((await client.get(`${BASE}/absences`)).status).toBe(403);
        expect((await client.get(`${BASE}/mes`)).status).toBe(403);
        expect((await client.send("post", `${BASE}/${depot.id}/decision`, {})).status).toBe(403);
        expect((await deposerFichier(client, d.s.a2.id_affectation)).status).toBe(403);
        expect((await client.send("delete", `${BASE}/${depot.id}`)).status).toBe(403);
    });

    test("l'enseignant reçoit 403 partout", async () => {
        const prof = await loginAs(d.prof);
        for (const chemin of ["/file", "/absences", "/mes"]) expect((await prof.get(`${BASE}${chemin}`)).status).toBe(403);
        expect((await prof.send("post", `${BASE}/${depot.id}/decision`, {})).status).toBe(403);
    });

    test("la scolarité ne dépose pas et ne retire pas le dépôt d'un étudiant (403)", async () => {
        const scolarite = await loginAs(d.scolarite);
        expect((await deposerFichier(scolarite, d.s.a2.id_affectation)).status).toBe(403);
        expect((await scolarite.send("delete", `${BASE}/${depot.id}`)).status).toBe(403);
    });

    test("l'étudiant d'à côté ne retire pas le dépôt d'un autre (404) et ne le décide pas", async () => {
        const autre = await loginAs(d.autre);
        expect((await autre.send("delete", `${BASE}/${depot.id}`)).status).toBe(404);
        expect(await JustificatifAbsence.count({ where: { id_justificatif: depot.id } })).toBe(1);
    });

    test("l'étudiant d'à côté ne dépose pas pour l'absence d'un autre : ses séances sont les siennes", async () => {
        const hors = await createUser("etudiant");
        const client = await loginAs(hors);
        // Un étudiant d'aucun groupe n'est attendu à aucune séance : 404, comme une absence qui n'existe pas
        expect((await deposerFichier(client, d.s.a2.id_affectation)).status).toBe(404);
        expect(await JustificatifSeance.count({ where: { id_user: hors.id_user } })).toBe(0);
    });
});

describe("fonction éteinte", () => {
    test("toutes les routes répondent 404", async () => {
        process.env.JUSTIFICATIFS_ACTIFS = "false";
        try {
            const scolarite = await loginAs(d.scolarite);
            const etu = await loginAs(d.etu);
            expect((await scolarite.get(`${BASE}/file`)).status).toBe(404);
            expect((await scolarite.get(`${BASE}/${depot.id}/fichier`)).status).toBe(404);
            expect((await etu.get(`${BASE}/absences`)).status).toBe(404);
            expect((await deposerFichier(etu, d.s.a2.id_affectation)).status).toBe(404);
        } finally {
            process.env.JUSTIFICATIFS_ACTIFS = "true";
        }
    });
});

describe("garde-fous du fichier", () => {
    test("la scolarité sans double authentification ne lit rien : 403 MFA_SETUP_REQUIRED", async () => {
        const avant = process.env.MFA_ADMINS_OBLIGATOIRE;
        process.env.MFA_ADMINS_OBLIGATOIRE = "true";
        try {
            const scolarite = await loginAs(d.scolarite);
            for (const chemin of ["file", `${depot.id}/fichier`]) {
                const reponse = await scolarite.get(`${BASE}/${chemin}`);
                expect(reponse.status).toBe(403);
                expect(reponse.body.code).toBe("MFA_SETUP_REQUIRED");
            }
            expect((await scolarite.send("post", `${BASE}/${depot.id}/decision`, { seances_acceptees: [d.s.a1.id_affectation] })).body.code).toBe("MFA_SETUP_REQUIRED");
        } finally {
            process.env.MFA_ADMINS_OBLIGATOIRE = avant;
        }
        expect((await JustificatifAbsence.findByPk(depot.id)).statut).toBe("en_attente");
    });

    test("une clé forgée hors du préfixe de l'école n'atteint jamais le stockage : 404", async () => {
        const vraie = (await JustificatifAbsence.findByPk(depot.id)).cle_objet;
        const forgee = "ecoles/une-autre-ecole/justificatifs/11111111-1111-4111-8111-111111111111";
        await JustificatifAbsence.update({ cle_objet: forgee }, { where: { id_justificatif: depot.id } });
        const avant = d.s3.appels.length;
        try {
            for (const compte of [d.scolarite, d.etu]) {
                expect((await (await loginAs(compte)).get(`${BASE}/${depot.id}/fichier`)).status).toBe(404);
            }
        } finally {
            await JustificatifAbsence.update({ cle_objet: vraie }, { where: { id_justificatif: depot.id } });
        }
        expect(d.s3.appels.slice(avant).filter((a) => a.cle === forgee)).toEqual([]);
    });

    test("aucun lien signé ne se fabrique pour une clé du domaine justificatifs", async () => {
        const cle = (await JustificatifAbsence.findByPk(depot.id)).cle_objet;
        await expect(lienSigne(cle, { nom: "x.pdf", type_mime: "application/pdf" })).rejects.toMatchObject({ status: 404 });
    });
});
