import { jest } from "@jest/globals";
import { closeDatabase, loginAs } from "./helpers/testApp.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { Affectation, JournalSecurite, JustificatifAbsence, JustificatifSeance, Notification } from "../../models/index.js";
import { deposerFichier, monterDecor } from "./helpers/justificatifsFixture.js";

/**
 * Décision de la scolarité (plan VSC-03a, § 8, « décision ») : la file, l'acceptation séance par
 * séance, le refus avec son motif, la décision concurrente, le redépôt après un refus, et ce que les
 * journaux et les alertes ne disent jamais.
 */

jest.setTimeout(120000);

let d;
const BASE = "/api/justificatifs";
const MOTIF = "Certificat illisible MOTIF-A-NE-JAMAIS-JOURNALISER";
const ids = (...noms) => noms.map((n) => d.s[n].id_affectation);
const liste = (...noms) => ids(...noms).join(",");

beforeAll(async () => {
    d = await monterDecor();
});
afterAll(async () => {
    d.retirer();
    await closeDatabase();
});
beforeEach(async () => {
    await resetRateLimiters();
    await Affectation.update({ date_seance: d.joursAvant(2) }, { where: { id_affectation: d.s.a1.id_affectation } });
    await JustificatifSeance.destroy({ where: {} });
    await JustificatifAbsence.destroy({ where: {} });
    await Notification.destroy({ where: {} });
    await JournalSecurite.destroy({ where: {} });
    d.s3.objets.clear();
});

const deposer = async (...noms) => (await deposerFichier(await loginAs(d.etu), liste(...noms))).body;
const decider = async (depot, corps) => (await loginAs(d.scolarite)).send("post", `${BASE}/${depot.id}/decision`, corps);
const etat = async (nom) => (await (await loginAs(d.etu)).get(`${BASE}/absences`)).body.data.find((a) => a.id_affectation === d.s[nom].id_affectation);

describe("la file", () => {
    test("la scolarité voit les dépôts à traiter, les plus anciens d'abord, avec l'étudiant et le poids, sans le fichier", async () => {
        const premier = await deposer("a1");
        const second = await deposer("a2");
        const reponse = await (await loginAs(d.scolarite)).get(`${BASE}/file`);
        expect(reponse.status).toBe(200);
        expect(reponse.body.total).toBe(2);
        expect(reponse.body.data.map((x) => x.id)).toEqual([premier.id, second.id]);
        expect(reponse.body.data[0]).toMatchObject({ statut: "en_attente", taille: premier.taille, etudiant: { nom: "Alami", prenom: "Sara" } });
        expect(JSON.stringify(reponse.body)).not.toMatch(/cle_objet|ecoles\//);
        expect((await (await loginAs(d.scolarite)).get(`${BASE}/file?statut=traite`)).body.total).toBe(0);
        expect((await (await loginAs(d.scolarite)).get(`${BASE}/file?statut=autre`)).status).toBe(400);
    });
});

describe("accepter, refuser", () => {
    test("accepter deux absences sur trois : les deux sont justifiées, la troisième refusée avec son motif, lu par l'étudiant seul", async () => {
        const depot = await deposer("a1", "a2", "a3");
        const reponse = await decider(depot, { seances_acceptees: ids("a1", "a2"), motif: `  ${MOTIF}  ` });
        expect(reponse.status).toBe(200);
        expect(reponse.body.statut).toBe("traite");
        expect((await etat("a1")).etat).toBe("justifiee");
        expect((await etat("a2")).etat).toBe("justifiee");
        expect(await etat("a3")).toMatchObject({ etat: "refusee", motif_refus: MOTIF, peut_deposer: true });
        expect((await etat("a1")).motif_refus).toBeNull();
        // L'étudiant d'à côté ne lit ni le dépôt ni le motif
        expect(JSON.stringify((await (await loginAs(d.autre)).get(`${BASE}/mes`)).body)).not.toContain("MOTIF");
        const ligne = await JustificatifAbsence.findByPk(depot.id);
        expect(ligne).toMatchObject({ statut: "traite", decide_par: d.scolarite.id_user, motif_refus: MOTIF });
    });

    test("tout accepter : aucun motif demandé ni gardé", async () => {
        const depot = await deposer("a1", "a2");
        const reponse = await decider(depot, { seances_acceptees: ids("a1", "a2"), motif: "ignoré" });
        expect(reponse.status).toBe(200);
        expect(reponse.body.motif_refus).toBeNull();
    });

    test("tout refuser sans motif donne 400 et ne change rien", async () => {
        const depot = await deposer("a1");
        const reponse = await decider(depot, { seances_acceptees: [] });
        expect(reponse.status).toBe(400);
        expect(reponse.body.code).toBe("MOTIF_REQUIS");
        expect((await JustificatifAbsence.findByPk(depot.id)).statut).toBe("en_attente");
        expect((await etat("a1")).etat).toBe("en_attente");
        expect((await decider(depot, { seances_acceptees: [], motif: "x".repeat(301) })).body.code).toBe("MOTIF_TROP_LONG");
    });

    test("une absence qui n'est pas dans ce dépôt donne 400", async () => {
        const depot = await deposer("a1");
        const reponse = await decider(depot, { seances_acceptees: ids("a1", "a2") });
        expect(reponse.status).toBe(400);
        expect(reponse.body.code).toBe("SEANCES_INCONNUES");
    });

    test("un dépôt déjà traité ne se décide plus (409), un dépôt inconnu donne 404", async () => {
        const depot = await deposer("a1");
        expect((await decider(depot, { seances_acceptees: ids("a1") })).status).toBe(200);
        expect((await decider(depot, { seances_acceptees: [] , motif: "non"})).status).toBe(409);
        expect((await decider({ id: 999999 }, { seances_acceptees: [] })).status).toBe(404);
    });

    test("deux décisions simultanées : une seule passe, l'autre reçoit 409", async () => {
        const depot = await deposer("a1", "a2");
        const [x, y] = await Promise.all([
            decider(depot, { seances_acceptees: ids("a1", "a2") }),
            decider(depot, { seances_acceptees: [], motif: "Refus simultané" }),
        ]);
        expect([x.status, y.status].sort()).toEqual([200, 409]);
        const lignes = await JustificatifSeance.findAll({ where: { id_justificatif: depot.id } });
        // Les deux absences portent la même décision : jamais un mélange des deux
        expect(new Set(lignes.map((l) => l.accepte)).size).toBe(1);
    });

    test("un dépôt retiré ne se décide plus : 404", async () => {
        const depot = await deposer("a1");
        await (await loginAs(d.etu)).send("delete", `${BASE}/${depot.id}`);
        expect((await decider(depot, { seances_acceptees: ids("a1") })).status).toBe(404);
    });
});

describe("corps de décision invalide", () => {
    const sansChangement = async (depot) => {
        expect((await JustificatifAbsence.findByPk(depot.id)).statut).toBe("en_attente");
        expect(await JustificatifSeance.count({ where: { id_justificatif: depot.id, accepte: null } })).toBe(depot.seances.length);
    };

    test.each([
        ["une chaîne", "12"],
        ["un objet", { a: 1 }],
        ["un nombre seul", 12],
        ["rien", undefined],
        ["un nul", null],
        ["un négatif", [-1]],
        ["zéro", [0]],
        ["une décimale", [1.5]],
        ["des numéros écrits en texte", ["12"]],
        ["un tableau dans le tableau", [[1]]],
    ])("seances_acceptees : %s donne 400 SEANCES_INVALIDES, jamais un refus total silencieux", async (_, valeur) => {
        const depot = await deposer("a1");
        const reponse = await decider(depot, { ...(valeur === undefined ? {} : { seances_acceptees: valeur }), motif: "Motif" });
        expect(reponse.status).toBe(400);
        expect(reponse.body.code).toBe("SEANCES_INVALIDES");
        await sansChangement(depot);
    });

    test("plus de trente absences acceptées : 400", async () => {
        const depot = await deposer("a1");
        const reponse = await decider(depot, { seances_acceptees: Array.from({ length: 31 }, (_, i) => i + 1) });
        expect(reponse.status).toBe(400);
        expect(reponse.body.code).toBe("SEANCES_INVALIDES");
        await sansChangement(depot);
    });

    test.each([
        ["un objet", { a: 1 }],
        ["un tableau", ["x"]],
        ["un nombre", 5],
        ["un booléen", true],
    ])("motif : %s donne 400 MOTIF_INVALIDE, même si tout est accepté, et rien n'est gardé", async (_, motif) => {
        const depot = await deposer("a1");
        for (const acceptees of [ids("a1"), []]) {
            const reponse = await decider(depot, { seances_acceptees: acceptees, motif });
            expect(reponse.status).toBe(400);
            expect(reponse.body.code).toBe("MOTIF_INVALIDE");
        }
        await sansChangement(depot);
        expect((await JustificatifAbsence.findByPk(depot.id)).motif_refus).toBeNull();
    });
});

describe("retrait d'un dépôt", () => {
    test("un dépôt déjà traité ne se retire plus : 409, le fichier et la décision restent", async () => {
        const depot = await deposer("a1");
        await decider(depot, { seances_acceptees: ids("a1") });
        const reponse = await (await loginAs(d.etu)).send("delete", `${BASE}/${depot.id}`);
        expect(reponse.status).toBe(409);
        expect(reponse.body.code).toBe("DEJA_TRAITE");
        expect(await JustificatifAbsence.findByPk(depot.id)).toMatchObject({ statut: "traite" });
        expect(d.s3.objets.size).toBe(1);
        expect((await etat("a1")).etat).toBe("justifiee");
    });

    test("un dépôt en attente se retire, fichier compris", async () => {
        const depot = await deposer("a1");
        expect((await (await loginAs(d.etu)).send("delete", `${BASE}/${depot.id}`)).status).toBe(200);
        expect(await JustificatifAbsence.findByPk(depot.id)).toBeNull();
        expect(d.s3.objets.size).toBe(0);
    });
});

describe("redépôt après un refus", () => {
    test("l'absence refusée reprend un nouveau dépôt ; l'ancien, vide, part avec son fichier", async () => {
        const premier = await deposer("a1", "a2");
        await decider(premier, { seances_acceptees: ids("a2"), motif: "Pièce incomplète" });
        const second = await deposer("a1");
        expect(second.seances).toHaveLength(1);
        expect((await etat("a1")).etat).toBe("en_attente");
        expect((await etat("a2")).etat).toBe("justifiee");
        // L'ancien dépôt garde la ligne acceptée : il reste
        expect(await JustificatifAbsence.findByPk(premier.id)).not.toBeNull();
        // Tout refusé puis tout repris : l'ancien dépôt n'a plus rien, il disparaît avec son fichier
        const troisieme = await deposer("a3");
        await decider(troisieme, { seances_acceptees: [], motif: "Non" });
        const objetsAvant = d.s3.objets.size;
        await deposer("a3");
        expect(await JustificatifAbsence.findByPk(troisieme.id)).toBeNull();
        expect(d.s3.objets.size).toBe(objetsAvant);
    });

    test("après un refus, sept jours de plus ; ensuite l'absence ne se redépose plus", async () => {
        const depot = await deposer("a1");
        await decider(depot, { seances_acceptees: [], motif: "Non" });
        // La séance date de 30 jours et la décision de 20 : le délai de la séance (15 jours) et les 7 jours sont écoulés
        await Affectation.update({ date_seance: d.joursAvant(30) }, { where: { id_affectation: d.s.a1.id_affectation } });
        await JustificatifAbsence.update({ decide_le: new Date(Date.now() - 20 * 24 * 3600 * 1000) }, { where: { id_justificatif: depot.id } });
        expect(await etat("a1")).toMatchObject({ etat: "refusee", peut_deposer: false });
        const reponse = await deposerFichier(await loginAs(d.etu), liste("a1"));
        expect(reponse.status).toBe(400);
        expect(reponse.body.code).toBe("DELAI_DEPASSE");
    });

    test("une absence acceptée ne reçoit pas de nouveau dépôt (409)", async () => {
        const depot = await deposer("a1");
        await decider(depot, { seances_acceptees: ids("a1") });
        expect((await deposerFichier(await loginAs(d.etu), liste("a1"))).status).toBe(409);
    });
});

describe("alertes et journaux", () => {
    test("l'étudiant est prévenu de chaque décision ; l'enseignant d'une acceptation seulement, sans motif ni fichier", async () => {
        const depot = await deposer("a1", "a2", "a3");
        await decider(depot, { seances_acceptees: ids("a1", "a2"), motif: MOTIF });
        const alertesEtudiant = await Notification.findAll({ where: { id_user: d.etu.id_user } });
        expect(alertesEtudiant).toHaveLength(1);
        expect(alertesEtudiant[0].message).toBe("Votre justificatif a été examiné : 2 absences justifiées, 1 refusée. Ouvrez vos absences pour lire le motif.");
        const alertesProf = await Notification.findAll({ where: { id_user: d.prof.id_user } });
        expect(alertesProf).toHaveLength(1);
        expect(alertesProf[0]).toMatchObject({ titre: "Absence justifiée", message: "Sara Alami : 2 absences justifiées dans vos séances." });
        for (const alerte of [...alertesEtudiant, ...alertesProf]) expect(`${alerte.titre} ${alerte.message}`).not.toMatch(/MOTIF-A-NE|médical|certificat|fichier|\.pdf/i);

        await Notification.destroy({ where: {} });
        const refuse = await deposer("a4");
        await decider(refuse, { seances_acceptees: [], motif: MOTIF });
        expect(await Notification.count({ where: { id_user: d.etu.id_user } })).toBe(1);
        expect(await Notification.count({ where: { id_user: d.prof.id_user } })).toBe(0);
    });

    test("le journal de sécurité ne garde que des numéros et des nombres ; rien ne s'écrit sur la console", async () => {
        const sorties = [];
        const ecrire = jest.spyOn(process.stdout, "write").mockImplementation((texte) => { sorties.push(String(texte)); return true; });
        const erreurs = jest.spyOn(console, "error").mockImplementation((...a) => sorties.push(a.join(" ")));
        let depot;
        try {
            depot = await deposer("a1", "a2");
            await decider(depot, { seances_acceptees: ids("a1"), motif: MOTIF });
            await (await loginAs(d.scolarite)).get(`${BASE}/${depot.id}/fichier`);
        } finally {
            ecrire.mockRestore();
            erreurs.mockRestore();
        }
        const evenements = await JournalSecurite.findAll({ where: { evenement: ["justificatif_depose", "justificatif_decide", "justificatif_lu"] }, order: [["id_evenement", "ASC"]] });
        expect(evenements.map((e) => e.evenement)).toEqual(["justificatif_depose", "justificatif_decide", "justificatif_lu"]);
        expect(evenements.map((e) => e.details)).toEqual([{ id_justificatif: depot.id, seances: 2 }, { id_justificatif: depot.id, acceptees: 1, refusees: 1 }, { id_justificatif: depot.id }]);
        expect(JSON.stringify(evenements)).not.toMatch(/MOTIF|\.pdf|%PDF/);
        expect(sorties.join("\n")).not.toMatch(/MOTIF-A-NE-JAMAIS|\.pdf|%PDF/);
    });
});
