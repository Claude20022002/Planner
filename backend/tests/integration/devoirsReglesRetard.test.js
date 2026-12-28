// Rôle : règle de retard et délais accordés (COU-02, lot 2), sur la vraie base : dépôt fermé, plus de temps, isolation entre étudiants, droits, purge, anonymisation et migration 0136.
import { resetDatabase, closeDatabase, createUser, createPlanningFixture, loginAs } from "./helpers/testApp.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { AnneeUniversitaire, Appartenir, CoursComposante, DelaiDevoir, Devoir, DevoirRendu, Enseignement, EnseignementEnseignant, Notification, Periode } from "../../models/index.js";
import { configurerS3DeTest, installerFauxS3 } from "../helpers/fauxS3.js";
import sequelize from "../../config/db.js";
import { down, up } from "../../migrations/0136-regle-retard-devoirs.js";
import { effacerCopiesDe, purgerFichiersDevoirs } from "../../services/devoirs/purgerFichiers.js";

const PDF = Buffer.from("%PDF-1.7\n%dossier-2099\n");
const HEURE = 3600 * 1000;
// À la seconde, comme la base la garde
const dans = (heures) => new Date(Math.floor((Date.now() + heures * HEURE) / 1000) * 1000).toISOString();
const ANCIEN = process.env.DEVOIRS_FICHIER_ACTIFS;
const queryInterface = sequelize.getQueryInterface();

let enseignant;
let autreEnseignant;
let amina;
let yanis;
let etranger;
let fixture;
let faux;
let retirerConfiguration;

const deposer = async (compte, id) => {
    const client = await loginAs(compte);
    return client.agent.put(`/api/devoirs/${id}/copie?nom=copie.pdf`).set("X-CSRF-Token", client.csrf).set("Content-Type", "application/pdf").send(PDF);
};
const creer = async (plus = {}) =>
    (await loginAs(enseignant)).send("post", "/api/devoirs", { type: "fichier", titre: "Dossier 2099", id_cours: fixture.cours.id_cours, id_groupe: fixture.groupe.id_groupe, date_limite: dans(24), ...plus });
const nouveau = async (plus) => (await creer(plus)).body.devoir.id;
/** Fait comme si la date limite était passée depuis `heures`. */
const vieillir = (id, heures, plus = {}) => Devoir.update({ date_limite: new Date(Date.now() - heures * HEURE), ...plus }, { where: { id_devoir: id } });
const accorder = async (compte, id, cible, jusquAu) => (await loginAs(compte)).send("put", `/api/devoirs/${id}/delais/${cible.id_user}`, { jusqu_au: jusquAu });
const echeance = async (compte, id, corps) => (await loginAs(compte)).send("put", `/api/devoirs/${id}/echeance`, corps);
const fiche = async (compte, id) => (await (await loginAs(compte)).get(`/api/devoirs/${id}/fichier`)).body;

beforeAll(async () => {
    process.env.DEVOIRS_FICHIER_ACTIFS = "true";
    retirerConfiguration = configurerS3DeTest();
    await resetDatabase({ reconstruire: true });
    const admin = await createUser("admin");
    enseignant = await createUser("enseignant");
    autreEnseignant = await createUser("enseignant");
    amina = await createUser("etudiant", { prenom: "Amina", nom: "Benali" });
    yanis = await createUser("etudiant", { prenom: "Yanis", nom: "Alaoui" });
    etranger = await createUser("etudiant");
    fixture = await createPlanningFixture({ admin, enseignant, etudiant: amina });
    await Appartenir.bulkCreate([
        { id_user_etudiant: yanis.id_user, id_groupe: fixture.groupe.id_groupe },
        { id_user_etudiant: etranger.id_user, id_groupe: fixture.autreGroupe.id_groupe },
    ]);
    const annee = await AnneeUniversitaire.create({ libelle: "2026-2027", date_debut: "2026-09-01", date_fin: "2027-07-31", active: true });
    const periode = await Periode.create({ id_annee: annee.id_annee, code: "S1", date_debut: "2026-09-14", date_fin: "2027-01-22", nb_semaines: 15 });
    const composante = await CoursComposante.create({ id_cours: fixture.cours.id_cours, type: "TD", volume_heures: 21, niveau_groupe: "promotion" });
    const enseignement = await Enseignement.create({ id_composante: composante.id_composante, id_periode: periode.id_periode, heures_prevues: 21 });
    await enseignement.setGroupes([fixture.groupe.id_groupe]);
    await EnseignementEnseignant.create({ id_enseignement: enseignement.id_enseignement, id_user: enseignant.id_user, role: "principal", statut_service: "accepte" });
});

afterAll(async () => {
    if (ANCIEN === undefined) delete process.env.DEVOIRS_FICHIER_ACTIFS;
    else process.env.DEVOIRS_FICHIER_ACTIFS = ANCIEN;
    faux?.retirer();
    retirerConfiguration?.();
    await closeDatabase();
});

beforeEach(() => {
    resetRateLimiters();
    faux = installerFauxS3();
});

describe("la règle décide au dépôt", () => {
    test("sans règle demandée : acceptée en retard, comme avant", async () => {
        const cree = await creer();
        expect(cree.body.devoir).toMatchObject({ regle_retard: "accepter", date_fermeture: null, depot_ouvert: true });
        await vieillir(cree.body.devoir.id, 48);
        expect((await deposer(amina, cree.body.devoir.id)).body).toMatchObject({ en_retard: true });
    });

    test("fermer : 409 DEPOT_FERME, aucun fichier rangé ni rendu écrit ; dans les cinq minutes, prise en retard", async () => {
        const id = await nouveau({ regle_retard: "fermer" });
        await vieillir(id, 1);
        const avant = faux.objets.size;
        const refus = await deposer(amina, id);
        expect(refus.status).toBe(409);
        expect(refus.body.code).toBe("DEPOT_FERME");
        expect(faux.objets.size).toBe(avant);
        expect(await DevoirRendu.count({ where: { id_devoir: id } })).toBe(0);
        expect((await fiche(amina, id)).devoir).toMatchObject({ depot_ouvert: false, ouvert: false });
        await vieillir(id, 2 / 60);
        expect((await deposer(amina, id)).body).toMatchObject({ en_retard: true });
    });

    test("délai : prise en retard jusqu'à la seconde date, refusée après ; seconde date obligatoire", async () => {
        expect((await creer({ regle_retard: "delai" })).status).toBe(400);
        const id = await nouveau({ regle_retard: "delai", date_fermeture: dans(48) });
        await vieillir(id, 1);
        expect((await deposer(amina, id)).body).toMatchObject({ en_retard: true });
        await vieillir(id, 3, { date_fermeture: new Date(Date.now() - HEURE) });
        expect((await deposer(yanis, id)).status).toBe(409);
    });
});

describe("plus de temps pour la classe", () => {
    test("la date recule, la classe est prévenue, une copie déposée dans le nouveau délai n'est plus en retard", async () => {
        const id = await nouveau({ regle_retard: "accepter" });
        await vieillir(id, 1);
        await deposer(amina, id);
        const reponse = await echeance(enseignant, id, { date_limite: dans(24) });
        expect(reponse.status).toBe(200);
        expect(reponse.body.notifies).toBe(2);
        expect((await DevoirRendu.findOne({ where: { id_devoir: id, id_user: amina.id_user } })).en_retard).toBe(false);
        expect(await Notification.count({ where: { titre: "Plus de temps pour un devoir", id_user: yanis.id_user } })).toBe(1);
    });

    test("jamais moins de temps ; un dépôt fermé peut se rouvrir", async () => {
        const id = await nouveau({ regle_retard: "delai", date_fermeture: dans(72) });
        for (const corps of [{ date_limite: dans(2) }, { regle_retard: "fermer" }, { date_fermeture: dans(48) }]) {
            const refus = await echeance(enseignant, id, corps);
            expect(refus.status).toBe(400);
            expect(refus.body.code).toBe("DELAI_REDUIT");
        }
        expect((await echeance(enseignant, id, {})).status).toBe(400);
        const ferme = await nouveau({ regle_retard: "fermer" });
        await vieillir(ferme, 5);
        expect((await echeance(enseignant, ferme, { regle_retard: "delai", date_fermeture: dans(24) })).body.devoir).toMatchObject({ depot_ouvert: true, ouvert: false });
        expect((await deposer(yanis, ferme)).body).toMatchObject({ en_retard: true });
    });
});

describe("délai d'un étudiant", () => {
    test("il dépose à temps, l'autre reste fermé et n'en sait rien", async () => {
        const id = await nouveau({ regle_retard: "fermer" });
        await vieillir(id, 5);
        const jusquAu = dans(24);
        expect((await accorder(enseignant, id, amina, jusquAu)).body).toMatchObject({ id_user: amina.id_user, jusqu_au: jusquAu });
        expect(await Notification.count({ where: { titre: "Délai accordé", id_user: amina.id_user } })).toBe(1);
        expect(await Notification.count({ where: { titre: "Délai accordé", id_user: yanis.id_user } })).toBe(0);

        expect((await fiche(amina, id)).devoir).toMatchObject({ date_limite: jusquAu, delai_accorde: true, depot_ouvert: true });
        const vueDeYanis = await fiche(yanis, id);
        expect(vueDeYanis.devoir).toMatchObject({ delai_accorde: false, depot_ouvert: false });
        expect(JSON.stringify(vueDeYanis)).not.toContain(jusquAu);
        const liste = (await (await loginAs(amina)).get("/api/devoirs/fichiers")).body.data;
        expect(liste.find((d) => d.id === id)).toMatchObject({ date_limite: jusquAu, delai_accorde: true });

        expect((await deposer(amina, id)).body).toMatchObject({ en_retard: false });
        expect((await deposer(yanis, id)).status).toBe(409);
        const copies = (await fiche(enseignant, id)).copies;
        expect(copies.find((c) => c.id_user === amina.id_user).delai).toBe(jusquAu);
        expect(copies.find((c) => c.id_user === yanis.id_user).delai).toBeNull();
    });

    test("se prolonge, ne se réduit pas ; une copie notée n'en reçoit pas", async () => {
        const id = await nouveau();
        expect((await accorder(enseignant, id, amina, dans(12))).body.code).toBe("DELAI_REDUIT");
        expect((await accorder(enseignant, id, amina, dans(48))).status).toBe(200);
        expect((await accorder(enseignant, id, amina, dans(36))).body.code).toBe("DELAI_REDUIT");
        expect((await accorder(enseignant, id, amina, dans(72))).status).toBe(200);
        expect(await DelaiDevoir.count({ where: { id_devoir: id } })).toBe(1);
        expect((await accorder(enseignant, id, amina, "bientôt")).status).toBe(400);
        await (await loginAs(enseignant)).send("put", `/api/devoirs/${id}/copies/${yanis.id_user}/note`, { note: 12 });
        expect((await accorder(enseignant, id, yanis, dans(48))).status).toBe(409);
    });

    test("droits : un étudiant, un autre enseignant et un étudiant d'une autre classe", async () => {
        const id = await nouveau();
        expect((await accorder(amina, id, amina, dans(48))).status).toBe(403);
        expect((await echeance(amina, id, { date_limite: dans(48) })).status).toBe(403);
        expect((await accorder(autreEnseignant, id, amina, dans(48))).status).toBe(403);
        expect((await echeance(autreEnseignant, id, { date_limite: dans(48) })).status).toBe(403);
        expect((await accorder(enseignant, id, etranger, dans(48))).status).toBe(404);
        expect((await accorder(enseignant, 999999, amina, dans(48))).status).toBe(404);
        expect(await DelaiDevoir.count({ where: { id_devoir: id } })).toBe(0);
    });
});

test("les délais partent à la purge de deux ans et à l'anonymisation", async () => {
    const ancien = await nouveau();
    const recent = await nouveau();
    for (const [id, eleve] of [[ancien, amina], [ancien, yanis], [recent, amina], [recent, yanis]]) await accorder(enseignant, id, eleve, dans(48));
    await vieillir(ancien, 3 * 366 * 24);
    await purgerFichiersDevoirs();
    expect(await DelaiDevoir.count({ where: { id_devoir: ancien } })).toBe(0);
    await effacerCopiesDe(amina.id_user);
    expect(await DelaiDevoir.count({ where: { id_user: amina.id_user } })).toBe(0);
    expect(await DelaiDevoir.count({ where: { id_devoir: recent, id_user: yanis.id_user } })).toBe(1);
});

test("0136 : rejouable ; le retour arrière est refusé tant qu'une règle ou un délai est posé, puis possible", async () => {
    await up({ queryInterface });
    await expect(down({ queryInterface })).rejects.toThrow("0136");
    await DelaiDevoir.destroy({ where: {} });
    await expect(down({ queryInterface })).rejects.toThrow("0136");
    await Devoir.update({ regle_retard: "accepter", date_fermeture: null }, { where: {} });
    const avant = await Devoir.count();
    await down({ queryInterface });
    expect((await queryInterface.describeTable("Devoirs")).regle_retard).toBeUndefined();
    await up({ queryInterface });
    expect(await Devoir.count({ where: { regle_retard: "accepter" } })).toBe(avant);
});
