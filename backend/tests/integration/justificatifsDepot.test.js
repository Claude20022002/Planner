import { jest } from "@jest/globals";
import { closeDatabase, loginAs } from "./helpers/testApp.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { JournalSecurite, JustificatifAbsence, JustificatifSeance } from "../../models/index.js";
import { EXECUTABLE, JPEG, PDF, PNG, deposerFichier, monterDecor } from "./helpers/justificatifsFixture.js";

/**
 * Liste des absences et dépôt d'un justificatif (plan VSC-03a, § 8, « dépôt ») : l'état de chaque
 * absence, les absences qui ne se justifient pas, le fichier vérifié par son contenu, les plafonds,
 * le retrait, le redépôt après un refus.
 */

jest.setTimeout(120000);

let d;
const BASE = "/api/justificatifs";
const ids = (...noms) => noms.map((n) => d.s[n].id_affectation).join(",");

beforeAll(async () => {
    d = await monterDecor();
});
afterAll(async () => {
    d.retirer();
    await closeDatabase();
});
beforeEach(async () => {
    await resetRateLimiters();
    await JustificatifSeance.destroy({ where: {} });
    await JustificatifAbsence.destroy({ where: {} });
    d.s3.objets.clear();
    d.s3.appels.length = 0;
});

describe("mes absences", () => {
    test("seules les séances passées, à appel fermé, sans présence, non annulées sont des absences", async () => {
        const etu = await loginAs(d.etu);
        const reponse = await etu.get(`${BASE}/absences`);
        expect(reponse.status).toBe(200);
        const trouvees = reponse.body.data.map((a) => a.id_affectation);
        for (const nom of ["a1", "a2", "a3", "a4", "a5", "a6", "ancienne"]) expect(trouvees).toContain(d.s[nom].id_affectation);
        for (const nom of ["presente", "annulee", "sansAppel", "futur"]) expect(trouvees).not.toContain(d.s[nom].id_affectation);
        expect(reponse.headers["cache-control"]).toBe("private, no-store");
        // Une absence lointaine du délai de 15 jours : plus de dépôt possible
        expect(reponse.body.data.find((a) => a.id_affectation === d.s.ancienne.id_affectation)).toMatchObject({ etat: "delai_depasse", peut_deposer: false });
        expect(reponse.body.data.find((a) => a.id_affectation === d.s.a1.id_affectation)).toMatchObject({ etat: "a_justifier", peut_deposer: true, cours: "Algorithmique", type_seance: "CM" });
    });

    test("une période mal écrite ou trop longue donne 400", async () => {
        const etu = await loginAs(d.etu);
        expect((await etu.get(`${BASE}/absences?du=hier`)).status).toBe(400);
        expect((await etu.get(`${BASE}/absences?du=2020-01-01&au=2026-12-01`)).status).toBe(400);
    });
});

describe("dépôt", () => {
    test("un dépôt de deux absences : le fichier est dans le stockage sous une clé aléatoire, sans nom", async () => {
        const etu = await loginAs(d.etu);
        const reponse = await deposerFichier(etu, ids("a1", "a2"), PDF);
        expect(reponse.status).toBe(201);
        expect(reponse.body).toMatchObject({ statut: "en_attente", type_mime: "application/pdf", taille: PDF.length, fichier_present: true });
        expect(reponse.body.seances).toHaveLength(2);
        expect(JSON.stringify(reponse.body)).not.toMatch(/cle_objet|ecoles\/|empreinte/);
        const ligne = await JustificatifAbsence.findByPk(reponse.body.id);
        expect(ligne.cle_objet).toMatch(/^ecoles\/[a-z0-9-]+\/justificatifs\/[0-9a-f-]{36}$/);
        expect(d.s3.objets.get(`planner/${ligne.cle_objet}`).contenu.equals(PDF)).toBe(true);
        // Les deux absences passent « en attente »
        const liste = (await etu.get(`${BASE}/absences`)).body.data;
        expect(liste.find((a) => a.id_affectation === d.s.a1.id_affectation)).toMatchObject({ etat: "en_attente", id_justificatif: reponse.body.id });
        const evenement = await JournalSecurite.findOne({ where: { evenement: "justificatif_depose" } });
        expect(evenement.details).toEqual({ id_justificatif: reponse.body.id, seances: 2 });
    });

    test.each([
        ["une image JPEG", JPEG, "image/jpeg"],
        ["une image PNG", PNG, "image/png"],
    ])("%s est acceptée", async (_nom, contenu, type) => {
        const etu = await loginAs(d.etu);
        expect((await deposerFichier(etu, ids("a1"), contenu, type)).status).toBe(201);
    });

    test("un exécutable renommé en PDF est refusé (400), rien n'est déposé", async () => {
        const etu = await loginAs(d.etu);
        const reponse = await deposerFichier(etu, ids("a1"), EXECUTABLE, "application/pdf");
        expect(reponse.status).toBe(400);
        expect(d.s3.objets.size).toBe(0);
        expect(await JustificatifAbsence.count()).toBe(0);
    });

    test("un type refusé (Word ou texte) ou un fichier vide donne 400", async () => {
        const etu = await loginAs(d.etu);
        expect((await deposerFichier(etu, ids("a1"), PDF, "application/vnd.openxmlformats-officedocument.wordprocessingml.document")).status).toBe(400);
        const typeRefuse = await deposerFichier(etu, ids("a1"), Buffer.from("bonjour"), "text/plain");
        expect(typeRefuse.status).toBe(400);
        expect(typeRefuse.body.message).toBe("Fichier : PDF, JPEG, PNG ou WebP seulement");
        expect(d.s3.objets.size).toBe(0);
        expect((await deposerFichier(etu, ids("a1"), Buffer.alloc(0), "application/pdf")).status).toBe(400);
    });

    test("un fichier de plus de 5 Mo est refusé (413)", async () => {
        const etu = await loginAs(d.etu);
        const trop = Buffer.concat([PDF, Buffer.alloc(5 * 1024 * 1024)]);
        expect((await deposerFichier(etu, ids("a1"), trop, "application/pdf")).status).toBe(413);
        expect(d.s3.objets.size).toBe(0);
    });

    test.each([
        ["/JavaScript", "%PDF-1.4\n1 0 obj\n<< /S /JavaScript /JS (app.alert(1)) >>\nendobj\n"],
        ["/Launch", "%PDF-1.4\n1 0 obj\n<< /S /Launch /F (cmd.exe) >>\nendobj\n"],
        ["un nom écrit en hexadécimal", "%PDF-1.4\n1 0 obj\n<< /S /Java#53cript >>\nendobj\n"],
        ["/OpenAction", "%PDF-1.4\n1 0 obj\n<< /OpenAction 2 0 R >>\nendobj\n"],
    ])("un PDF avec %s est refusé", async (_nom, texte) => {
        const etu = await loginAs(d.etu);
        const reponse = await deposerFichier(etu, ids("a1"), Buffer.from(texte), "application/pdf");
        expect(reponse.status).toBe(400);
        expect(reponse.body.code).toBe("PDF_ACTIF");
        expect(d.s3.objets.size).toBe(0);
    });

    test("des absences mal désignées : aucune, doublon, hors forme, trop nombreuses", async () => {
        const etu = await loginAs(d.etu);
        expect((await deposerFichier(etu, "")).status).toBe(400);
        expect((await deposerFichier(etu, "abc")).status).toBe(400);
        expect((await deposerFichier(etu, "0")).status).toBe(400);
        expect((await deposerFichier(etu, Array.from({ length: 31 }, (_, n) => n + 1).join(","))).status).toBe(400);
        expect((await deposerFichier(etu, `${ids("a1")},${ids("a1")}`)).status).toBe(201);
    });

    test("ce qui n'est pas une absence ne se justifie pas : présent, annulée, appel non fermé, à venir (400)", async () => {
        const etu = await loginAs(d.etu);
        for (const nom of ["presente", "annulee", "sansAppel", "futur"]) {
            const reponse = await deposerFichier(etu, ids(nom));
            expect(reponse.status).toBe(400);
            expect(reponse.body.code).toBe("ABSENCE_NON_JUSTIFIABLE");
        }
        expect(d.s3.objets.size).toBe(0);
    });

    test("une absence introuvable donne 404 ; une séance d'un autre groupe aussi", async () => {
        const etu = await loginAs(d.etu);
        expect((await deposerFichier(etu, "999999")).status).toBe(404);
        // Mélange : une absence valable et une inconnue : rien n'est déposé
        expect((await deposerFichier(etu, `${ids("a1")},999999`)).status).toBe(404);
        expect(d.s3.objets.size).toBe(0);
    });

    test("le délai de 15 jours : une absence plus ancienne ne se dépose plus (400)", async () => {
        const etu = await loginAs(d.etu);
        const reponse = await deposerFichier(etu, ids("ancienne"));
        expect(reponse.status).toBe(400);
        expect(reponse.body.code).toBe("DELAI_DEPASSE");
    });

    test("une absence déjà en attente ne reçoit pas un deuxième dépôt (409)", async () => {
        const etu = await loginAs(d.etu);
        expect((await deposerFichier(etu, ids("a1"))).status).toBe(201);
        const reponse = await deposerFichier(etu, `${ids("a1")},${ids("a2")}`);
        expect(reponse.status).toBe(409);
        // Le dépôt refusé n'a rien laissé : un fichier seulement, le premier
        expect(d.s3.objets.size).toBe(1);
        expect(await JustificatifAbsence.count()).toBe(1);
    });

    test("cinq dépôts en attente au plus (409)", async () => {
        const etu = await loginAs(d.etu);
        for (const nom of ["a1", "a2", "a3", "a4", "a5"]) expect((await deposerFichier(etu, ids(nom))).status).toBe(201);
        const sixieme = await deposerFichier(etu, ids("a6"));
        expect(sixieme.status).toBe(409);
        expect(sixieme.body.code).toBe("TROP_DE_DEPOTS");
        expect(d.s3.objets.size).toBe(5);
    });

    test("un étudiant d'à côté ne voit pas ses dépôts dans les miens", async () => {
        const etu = await loginAs(d.etu);
        await deposerFichier(etu, ids("a1"));
        expect((await (await loginAs(d.autre)).get(`${BASE}/mes`)).body.data).toEqual([]);
        expect((await etu.get(`${BASE}/mes`)).body.data).toHaveLength(1);
    });

    test("stockage éteint : le dépôt échoue sans rien laisser en base", async () => {
        const etu = await loginAs(d.etu);
        d.s3.panne(true);
        try {
            expect((await deposerFichier(etu, ids("a1"))).status).toBe(502);
        } finally {
            d.s3.panne(false);
        }
        expect(await JustificatifAbsence.count()).toBe(0);
        expect(await JustificatifSeance.count()).toBe(0);
    });
});

describe("retrait", () => {
    test("retirer un dépôt en attente efface le fichier et les rattachements ; l'absence redevient à justifier", async () => {
        const etu = await loginAs(d.etu);
        const depot = (await deposerFichier(etu, ids("a1", "a2"))).body;
        expect(d.s3.objets.size).toBe(1);
        expect((await etu.send("delete", `${BASE}/${depot.id}`)).status).toBe(200);
        expect(d.s3.objets.size).toBe(0);
        expect(await JustificatifAbsence.count()).toBe(0);
        expect((await etu.get(`${BASE}/absences`)).body.data.find((a) => a.id_affectation === d.s.a1.id_affectation).etat).toBe("a_justifier");
    });

    test("si le stockage ne répond pas, le dépôt reste", async () => {
        const etu = await loginAs(d.etu);
        const depot = (await deposerFichier(etu, ids("a1"))).body;
        d.s3.panne(true);
        try {
            expect((await etu.send("delete", `${BASE}/${depot.id}`)).status).toBe(502);
        } finally {
            d.s3.panne(false);
        }
        expect(await JustificatifAbsence.count()).toBe(1);
    });
});
