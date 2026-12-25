import { jest } from "@jest/globals";
import { closeDatabase, loginAs } from "./helpers/testApp.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { JournalSecurite, JustificatifAbsence, JustificatifSeance, Presence, Users } from "../../models/index.js";
import { purgerJustificatifs } from "../../services/absences/conservation.js";
import { anonymiser } from "../../services/desactivation/anonymisation.js";
import { deposerFichier, monterDecor } from "./helpers/justificatifsFixture.js";

/**
 * Ce que la justification change ailleurs, et la fin de vie des fichiers (plan VSC-03a, § 4 et § 8) :
 * le bilan, l'export et la liste d'appel de l'enseignant montrent « justifiée » sans changer le taux ;
 * la correction de l'enseignant efface l'absence ; la purge à 12 mois ne garde que la décision ;
 * l'anonymisation retire fichiers et dépôts.
 */

jest.setTimeout(400000);

let d;
let base;
const BASE = "/api/justificatifs";
const ids = (...noms) => noms.map((n) => d.s[n].id_affectation);
const MOIS = 30 * 24 * 3600 * 1000;

beforeAll(async () => {
    d = await monterDecor();
    base = `/api/classes/${d.fixture.cours.id_cours}/${d.fixture.groupe.id_groupe}`;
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
    d.s3.panne(false);
});

const deposer = async (...noms) => (await deposerFichier(await loginAs(d.etu), ids(...noms).join(","))).body;
const decider = async (depot, corps) => (await loginAs(d.scolarite)).send("post", `${BASE}/${depot.id}/decision`, corps);
const eleve = async () => (await (await loginAs(d.prof)).get(`${base}/eleves`)).body.etudiants.find((e) => e.id_user === d.etu.id_user);

describe("lecteurs de l'enseignant", () => {
    test("une absence justifiée est comptée à part ; le taux ne bouge pas", async () => {
        const avant = await eleve();
        const depot = await deposer("a1", "a2");
        await decider(depot, { seances_acceptees: ids("a1", "a2") });
        const apres = await eleve();
        expect(apres.absences_justifiees).toBe(2);
        expect(apres.absences).toBe(avant.absences);
        expect(apres.taux).toBe(avant.taux);
        // Une absence seulement déposée ou refusée n'est pas « justifiée »
        const refuse = await deposer("a3");
        await decider(refuse, { seances_acceptees: [], motif: "Non" });
        expect((await eleve()).absences_justifiees).toBe(2);
    });

    test("export CSV : colonne « Dont justifiées » et lettre J", async () => {
        await decider(await deposer("a1"), { seances_acceptees: ids("a1") });
        const res = await (await loginAs(d.prof)).get(`${base}/presences.csv`);
        const lignes = res.text.replace(/^\uFEFF/, "").trim().split("\r\n");
        expect(lignes[0]).toContain("Dont justifiées");
        const sara = lignes.find((l) => l.startsWith("Alami;Sara;")).split(";");
        expect(sara).toContain("J");
        expect(lignes.find((l) => l.startsWith("Bennani;Omar;")).split(";")).not.toContain("J");
    });

    test("historique des séances et liste d'appel : absents justifiés, et « justifiee » pour l'étudiant", async () => {
        await decider(await deposer("a1"), { seances_acceptees: ids("a1") });
        const client = await loginAs(d.prof);
        const appels = (await client.get(`${base}/appels`)).body;
        expect(appels.find((s) => s.id_affectation === d.s.a1.id_affectation)?.absents_justifies ?? appels.find((s) => s.absents_justifies === 1)?.absents_justifies).toBe(1);
        const liste = (await client.get(`/api/presences/seances/${d.s.a1.id_affectation}`)).body;
        expect(liste.etudiants.find((e) => e.id_user === d.etu.id_user).justifiee).toBe(true);
        expect(liste.etudiants.find((e) => e.id_user === d.autre.id_user).justifiee).toBe(false);
    });

    test("l'enseignant qui corrige la présence fait disparaître l'absence de la liste de l'étudiant", async () => {
        await decider(await deposer("a1"), { seances_acceptees: ids("a1") });
        const reponse = await (await loginAs(d.prof)).send("put", `/api/presences/seances/${d.s.a1.id_affectation}/etudiants/${d.etu.id_user}`, { statut: "present" });
        expect(reponse.status).toBe(200);
        const absences = (await (await loginAs(d.etu)).get(`${BASE}/absences`)).body.data;
        expect(absences.some((a) => a.id_affectation === d.s.a1.id_affectation)).toBe(false);
        await Presence.destroy({ where: { id_affectation: d.s.a1.id_affectation, id_user: d.etu.id_user } });
    });
});

describe("conservation et effacement", () => {
    test("12 mois après la décision, le fichier part et la décision reste ; rien avant", async () => {
        const depot = await deposer("a1");
        await decider(depot, { seances_acceptees: ids("a1") });
        expect(await purgerJustificatifs(new Date(Date.now() + 11 * MOIS))).toBe(0);
        expect(d.s3.objets.size).toBe(1);
        expect(await purgerJustificatifs(new Date(Date.now() + 13 * MOIS))).toBe(1);
        expect(d.s3.objets.size).toBe(0);
        const ligne = await JustificatifAbsence.findByPk(depot.id);
        expect(ligne.cle_objet).toBeNull();
        expect(ligne.fichier_efface_le).not.toBeNull();
        expect(await JustificatifSeance.count({ where: { id_justificatif: depot.id, accepte: true } })).toBe(1);
        expect((await (await loginAs(d.scolarite)).get(`${BASE}/${depot.id}/fichier`)).status).toBe(410);
        expect((await (await loginAs(d.etu)).get(`${BASE}/absences`)).body.data.find((a) => a.id_affectation === d.s.a1.id_affectation).etat).toBe("justifiee");
        expect(await purgerJustificatifs(new Date(Date.now() + 14 * MOIS))).toBe(0);
        expect(await JournalSecurite.count({ where: { evenement: "justificatifs_purges" } })).toBeGreaterThanOrEqual(1);
    });

    test("un dépôt jamais traité part aussi, 12 mois après son dépôt", async () => {
        await deposer("a1");
        expect(await purgerJustificatifs(new Date(Date.now() + 13 * MOIS))).toBe(1);
        expect(d.s3.objets.size).toBe(0);
    });

    test("si le stockage est en panne, la clé reste et le passage suivant réessaie", async () => {
        const depot = await deposer("a1");
        d.s3.panne(true);
        expect(await purgerJustificatifs(new Date(Date.now() + 13 * MOIS))).toBe(0);
        d.s3.panne(false);
        expect((await JustificatifAbsence.findByPk(depot.id)).cle_objet).not.toBeNull();
        expect(await purgerJustificatifs(new Date(Date.now() + 13 * MOIS))).toBe(1);
    });

    test("l'anonymisation de l'étudiant retire ses fichiers et ses dépôts, pas ceux d'un autre", async () => {
        await deposer("a1", "a2");
        await deposerFichier(await loginAs(d.autre), ids("a1").join(","));
        expect(d.s3.objets.size).toBe(2);
        await Users.update({ actif: false }, { where: { id_user: d.etu.id_user } });
        await anonymiser(d.admin, d.etu.id_user);
        expect(await JustificatifAbsence.count({ where: { id_user: d.etu.id_user } })).toBe(0);
        expect(await JustificatifSeance.count({ where: { id_user: d.etu.id_user } })).toBe(0);
        expect(d.s3.objets.size).toBe(1);
        expect(await JustificatifAbsence.count({ where: { id_user: d.autre.id_user } })).toBe(1);
    });

    test("une panne du stockage empêche l'anonymisation : rien n'est effacé", async () => {
        await deposerFichier(await loginAs(d.autre), ids("a4").join(","));
        await Users.update({ actif: false }, { where: { id_user: d.autre.id_user } });
        d.s3.panne(true);
        await expect(anonymiser(d.admin, d.autre.id_user)).rejects.toMatchObject({ status: 503, code: "JUSTIFICATIFS_NON_RETIRES" });
        d.s3.panne(false);
        expect(await JustificatifAbsence.count({ where: { id_user: d.autre.id_user } })).toBe(1);
        expect((await Users.findByPk(d.autre.id_user)).anonymise_le).toBeNull();
    });
});
