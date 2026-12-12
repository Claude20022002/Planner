import { jest } from "@jest/globals";
import { anonymous, closeDatabase, createUser, loginAs } from "./helpers/testApp.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { JournalSecurite, JustificatifAbsence, JustificatifSeance } from "../../models/index.js";
import { remplacerRoles } from "../../services/habilitations/attribution.js";
import { DEPOTS_GUICHET_PAR_HEURE } from "../../services/absences/regles.js";
import { EXECUTABLE, PDF, deposerFichier, monterDecor } from "./helpers/justificatifsFixture.js";

/**
 * Guichet de la scolarité (plan VSC-03a, lot 3, § 8) : la scolarité dépose à la place d'un étudiant, sans
 * délai, avec les mêmes contrôles de fichier ; aucun autre rôle n'y entre ; le dépôt se décide ensuite
 * comme les autres ; le journal garde des numéros seulement.
 */

jest.setTimeout(120000);

let d;
const BASE = "/api/justificatifs";
const ids = (...noms) => noms.map((n) => d.s[n].id_affectation).join(",");
const PDF_ACTIF = Buffer.from("%PDF-1.4\n1 0 obj\n<< /Type /Catalog /OpenAction << /S /JavaScript /JS (x) >> >>\nendobj\n%%EOF\n");

const auGuichet = (client, etudiant, seances, contenu = PDF, type = "application/pdf") =>
    client.agent.post(`${BASE}/guichet?etudiant=${etudiant}&seances=${seances}`).set("X-CSRF-Token", client.csrf).set("Content-Type", type).send(contenu);

beforeAll(async () => {
    d = await monterDecor();
});
afterAll(async () => {
    d.retirer();
    await closeDatabase();
});
beforeEach(async () => {
    await resetRateLimiters();
    await JournalSecurite.destroy({ where: {} });
    await JustificatifSeance.destroy({ where: {} });
    await JustificatifAbsence.destroy({ where: {} });
    d.s3.objets.clear();
    d.s3.appels.length = 0;
    process.env.JUSTIFICATIFS_ACTIFS = "true";
});

const avecRole = async (role) => {
    const compte = await createUser("enseignant");
    await remplacerRoles(d.admin, compte.id_user, { roles: [role], portees: role === "resp_pedagogique" ? [{ type: "ecole" }] : [] });
    return loginAs(compte);
};

describe("droits", () => {
    test("l'étudiant, l'enseignant, la direction et les autres rôles reçoivent 403 sur les deux routes", async () => {
        const clients = [await loginAs(d.etu), await loginAs(d.prof), await avecRole("direction"), await avecRole("admin_systeme"), await avecRole("resp_pedagogique"), await loginAs(await createUser("personnel"))];
        for (const client of clients) {
            expect((await client.get(`${BASE}/guichet/absences?etudiant=${d.etu.id_user}`)).status).toBe(403);
            const reponse = await auGuichet(client, d.etu.id_user, ids("a1"));
            expect(reponse.status).toBe(403);
            expect(reponse.body.code).toBe("DROIT_REQUIS");
        }
        expect(await JustificatifAbsence.count()).toBe(0);
    });

    test("sans connexion, 401", async () => {
        expect((await anonymous().get(`${BASE}/guichet/absences?etudiant=${d.etu.id_user}`)).status).toBe(401);
    });

    test("fonction éteinte : 404 sur les deux routes", async () => {
        const scolarite = await loginAs(d.scolarite);
        process.env.JUSTIFICATIFS_ACTIFS = "false";
        expect((await scolarite.get(`${BASE}/guichet/absences?etudiant=${d.etu.id_user}`)).status).toBe(404);
        expect((await auGuichet(scolarite, d.etu.id_user, ids("a1"))).status).toBe(404);
    });
});

describe("recherche d'un étudiant", () => {
    test("par nom, prénom ou numéro : seulement de quoi le reconnaître, sans adresse ni téléphone ni compte du personnel", async () => {
        const scolarite = await loginAs(d.scolarite);
        const parNom = await scolarite.get(`${BASE}/guichet/etudiants?q=alam`);
        expect(parNom.status).toBe(200);
        expect(parNom.headers["cache-control"]).toBe("private, no-store");
        expect(parNom.body.data).toHaveLength(1);
        expect(Object.keys(parNom.body.data[0]).sort()).toEqual(["id_user", "nom", "numero_etudiant", "prenom"]);
        expect(parNom.body.data[0]).toMatchObject({ id_user: d.etu.id_user, nom: "Alami", prenom: "Sara" });
        expect((await scolarite.get(`${BASE}/guichet/etudiants?q=omar`)).body.data.map((e) => e.id_user)).toEqual([d.autre.id_user]);
        expect((await scolarite.get(`${BASE}/guichet/etudiants?q=${encodeURIComponent(parNom.body.data[0].numero_etudiant)}`)).body.data.map((e) => e.id_user)).toContain(d.etu.id_user);
        expect((await scolarite.get(`${BASE}/guichet/etudiants?q=zzzzzz`)).body.data).toEqual([]);
    });

    test("moins de deux lettres : 400 ; un caractère de recherche (%) ne rend pas tout le monde", async () => {
        const scolarite = await loginAs(d.scolarite);
        expect((await scolarite.get(`${BASE}/guichet/etudiants?q=a`)).body.code).toBe("RECHERCHE_COURTE");
        expect((await scolarite.get(`${BASE}/guichet/etudiants`)).status).toBe(400);
        expect((await scolarite.get(`${BASE}/guichet/etudiants?q=${encodeURIComponent("%%")}`)).body.data).toEqual([]);
    });

    test("étudiant, enseignant, direction : 403", async () => {
        for (const client of [await loginAs(d.etu), await loginAs(d.prof), await avecRole("direction")]) {
            expect((await client.get(`${BASE}/guichet/etudiants?q=alami`)).status).toBe(403);
        }
    });
});

describe("absences d'un étudiant, vues par la scolarité", () => {
    test("même calcul que pour l'étudiant ; une absence hors délai reste justifiable ; aucun motif de refus", async () => {
        const scolarite = await loginAs(d.scolarite);
        const reponse = await scolarite.get(`${BASE}/guichet/absences?etudiant=${d.etu.id_user}&du=${d.joursAvant(40)}`);
        expect(reponse.status).toBe(200);
        expect(reponse.headers["cache-control"]).toBe("private, no-store");
        const trouvees = reponse.body.data.map((a) => a.id_affectation);
        for (const nom of ["a1", "ancienne"]) expect(trouvees).toContain(d.s[nom].id_affectation);
        for (const nom of ["presente", "annulee", "sansAppel", "futur"]) expect(trouvees).not.toContain(d.s[nom].id_affectation);
        expect(reponse.body.data.find((a) => a.id_affectation === d.s.ancienne.id_affectation)).toMatchObject({ etat: "delai_depasse", peut_deposer: true });
        expect(JSON.stringify(reponse.body)).not.toMatch(/motif_refus/);
    });

    test("une absence refusée ne laisse pas voir son motif ; une absence en attente ou justifiée ne se redépose pas", async () => {
        const etu = await loginAs(d.etu);
        const depot = (await deposerFichier(etu, ids("a1", "a2"))).body;
        const scolarite = await loginAs(d.scolarite);
        await scolarite.agent.post(`${BASE}/${depot.id}/decision`).set("X-CSRF-Token", scolarite.csrf).send({ seances_acceptees: [d.s.a1.id_affectation], motif: "Pièce illisible" });
        const reponse = await scolarite.get(`${BASE}/guichet/absences?etudiant=${d.etu.id_user}`);
        expect(JSON.stringify(reponse.body)).not.toMatch(/Pièce illisible|motif_refus/);
        const par = (nom) => reponse.body.data.find((a) => a.id_affectation === d.s[nom].id_affectation);
        expect(par("a1")).toMatchObject({ etat: "justifiee", peut_deposer: false });
        expect(par("a2")).toMatchObject({ etat: "refusee", peut_deposer: true });
    });

    test("étudiant absent, illisible ou inconnu : 400 ou 404, jamais une liste", async () => {
        const scolarite = await loginAs(d.scolarite);
        expect((await scolarite.get(`${BASE}/guichet/absences`)).body.code).toBe("ETUDIANT_INVALIDE");
        expect((await scolarite.get(`${BASE}/guichet/absences?etudiant=abc`)).status).toBe(400);
        expect((await scolarite.get(`${BASE}/guichet/absences?etudiant=999999`)).body.code).toBe("ETUDIANT_INTROUVABLE");
        // Un compte qui n'est pas celui d'un étudiant n'a pas d'absences à justifier
        expect((await scolarite.get(`${BASE}/guichet/absences?etudiant=${d.prof.id_user}`)).status).toBe(404);
    });
});

describe("dépôt à la place de l'étudiant", () => {
    test("201 : le dépôt est celui de l'étudiant, déposé par la scolarité, en attente", async () => {
        const scolarite = await loginAs(d.scolarite);
        const reponse = await auGuichet(scolarite, d.etu.id_user, ids("a1", "a2"));
        expect(reponse.status).toBe(201);
        expect(reponse.body).toMatchObject({ statut: "en_attente", type_mime: "application/pdf", fichier_present: true });
        const ligne = await JustificatifAbsence.findByPk(reponse.body.id);
        expect(ligne.id_user).toBe(d.etu.id_user);
        expect(ligne.depose_par).toBe(d.scolarite.id_user);
        expect(await JustificatifSeance.count({ where: { id_justificatif: ligne.id_justificatif, id_user: d.etu.id_user } })).toBe(2);
        expect(d.s3.objets.get(`planner/${ligne.cle_objet}`).contenu.equals(PDF)).toBe(true);
        // L'étudiant voit son dépôt, et lit son fichier
        const etu = await loginAs(d.etu);
        expect((await etu.get(`${BASE}/mes`)).body.data.map((x) => x.id)).toContain(reponse.body.id);
        expect((await etu.get(`${BASE}/${reponse.body.id}/fichier`)).status).toBe(200);
    });

    test("hors délai : la scolarité dépose, l'étudiant lui-même est refusé (DELAI_DEPASSE)", async () => {
        const etu = await loginAs(d.etu);
        const refus = await deposerFichier(etu, ids("ancienne"));
        expect(refus.status).toBe(400);
        expect(refus.body.code).toBe("DELAI_DEPASSE");
        const scolarite = await loginAs(d.scolarite);
        expect((await auGuichet(scolarite, d.etu.id_user, ids("ancienne"))).status).toBe(201);
    });

    test.each([["présent", "presente"], ["séance annulée", "annulee"], ["appel non fermé", "sansAppel"], ["séance à venir", "futur"]])("une séance où l'étudiant était %s n'est pas justifiable (400)", async (_n, nom) => {
        const scolarite = await loginAs(d.scolarite);
        const reponse = await auGuichet(scolarite, d.etu.id_user, ids(nom));
        expect(reponse.status).toBe(400);
        expect(reponse.body.code).toBe("ABSENCE_NON_JUSTIFIABLE");
    });

    test("l'absence d'un autre étudiant n'est pas celle-ci : une séance hors de sa classe répond 404", async () => {
        const scolarite = await loginAs(d.scolarite);
        const reponse = await auGuichet(scolarite, d.etu.id_user, "999999");
        expect(reponse.status).toBe(404);
        expect(reponse.body.code).toBe("ABSENCE_INTROUVABLE");
    });

    test("les mêmes refus de fichier que le dépôt de l'étudiant : exécutable renommé, PDF actif, vide, trop gros, type hors liste", async () => {
        const scolarite = await loginAs(d.scolarite);
        const un = ids("a1");
        expect((await auGuichet(scolarite, d.etu.id_user, un, EXECUTABLE)).status).toBe(400);
        const actif = await auGuichet(scolarite, d.etu.id_user, un, PDF_ACTIF);
        expect(actif.status).toBe(400);
        expect(actif.body.code).toBe("PDF_ACTIF");
        expect((await auGuichet(scolarite, d.etu.id_user, un, Buffer.alloc(0))).status).toBe(400);
        expect((await auGuichet(scolarite, d.etu.id_user, un, Buffer.concat([PDF, Buffer.alloc(5 * 1024 * 1024)]))).status).toBe(413);
        expect((await auGuichet(scolarite, d.etu.id_user, un, Buffer.from("PK\u0003\u0004 archive"), "application/zip")).status).toBeGreaterThanOrEqual(400);
        expect(await JustificatifAbsence.count()).toBe(0);
        expect(d.s3.objets.size).toBe(0);
    });

    test("même plafond : 5 dépôts en attente par étudiant, le sixième répond 409", async () => {
        const scolarite = await loginAs(d.scolarite);
        for (const nom of ["a1", "a2", "a3", "a4", "a5"]) expect((await auGuichet(scolarite, d.etu.id_user, ids(nom))).status).toBe(201);
        const sixieme = await auGuichet(scolarite, d.etu.id_user, ids("a6"));
        expect(sixieme.status).toBe(409);
        expect(sixieme.body.code).toBe("TROP_DE_DEPOTS");
        expect(sixieme.body.message).toMatch(/Cet étudiant/);
    });

    test("même absence deux fois : 409 ; étudiant inconnu, absent ou non étudiant : aucun dépôt", async () => {
        const scolarite = await loginAs(d.scolarite);
        expect((await auGuichet(scolarite, d.etu.id_user, ids("a1"))).status).toBe(201);
        const doublon = await auGuichet(scolarite, d.etu.id_user, ids("a1"));
        expect(doublon.status).toBe(409);
        expect(doublon.body.code).toBe("ABSENCE_DEJA_JUSTIFIEE");
        expect((await auGuichet(scolarite, 999999, ids("a2"))).status).toBe(404);
        expect((await auGuichet(scolarite, "", ids("a2"))).status).toBe(400);
        expect((await auGuichet(scolarite, d.prof.id_user, ids("a2"))).status).toBe(404);
        expect(await JustificatifAbsence.count()).toBe(1);
    });

    test("débit : 30 dépôts par heure et par compte de la scolarité, puis 429", async () => {
        const scolarite = await loginAs(d.scolarite);
        let dernier;
        for (let i = 0; i <= DEPOTS_GUICHET_PAR_HEURE; i += 1) dernier = await auGuichet(scolarite, d.etu.id_user, "pas-un-numero");
        expect(dernier.status).toBe(429);
    });
});

describe("décision et journal", () => {
    test("la scolarité décide le dépôt du guichet comme les autres : décideur enregistré, absence justifiée, taux inchangé", async () => {
        const scolarite = await loginAs(d.scolarite);
        const depot = (await auGuichet(scolarite, d.etu.id_user, ids("a1", "ancienne"))).body;
        const decision = await scolarite.agent.post(`${BASE}/${depot.id}/decision`).set("X-CSRF-Token", scolarite.csrf).send({ seances_acceptees: [d.s.a1.id_affectation, d.s.ancienne.id_affectation] });
        expect(decision.status).toBe(200);
        const ligne = await JustificatifAbsence.findByPk(depot.id);
        expect(ligne).toMatchObject({ statut: "traite", decide_par: d.scolarite.id_user, depose_par: d.scolarite.id_user });
        const liste = (await (await loginAs(d.etu)).get(`${BASE}/absences?du=${d.joursAvant(40)}`)).body.data;
        expect(liste.find((a) => a.id_affectation === d.s.ancienne.id_affectation)).toMatchObject({ etat: "justifiee" });
    });

    test("le journal dit qui a déposé pour qui, avec des numéros seulement ; aucun nom de fichier ni mot de santé", async () => {
        const scolarite = await loginAs(d.scolarite);
        const depot = (await auGuichet(scolarite, d.etu.id_user, ids("a1", "a2"))).body;
        const evenement = await JournalSecurite.findOne({ where: { evenement: "justificatif_depose" } });
        expect(evenement.details).toEqual({ id_justificatif: depot.id, seances: 2, etudiant: d.etu.id_user, guichet: true });
        expect(evenement.id_user).toBe(d.scolarite.id_user);
        expect(JSON.stringify(evenement.toJSON())).not.toMatch(/\.pdf|certificat|médical|medical/i);
    });
});
