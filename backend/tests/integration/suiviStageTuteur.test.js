// Le lien du tuteur : ce qu'il montre, ce qu'il peut écrire, et quand il cesse de valoir.
import { anonymous, closeDatabase, createPlanningFixture, createUser, loginAs, resetDatabase } from "./helpers/testApp.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { ConventionStage, PresenceStage } from "../../models/index.js";
import { aujourdhui } from "../../services/planning/affectationRules.js";
import { semaineEnCours } from "../../services/stages/vueTuteur.js";

/**
 * Décisions du chef, 28 décembre 2026 : l'école a le dernier mot sur une demi-journée ; le tuteur lit
 * « présent » ou « absent », jamais un motif ; changer de référent coupe le lien.
 */

let admin;
let referent;
let successeur;
let etudiant;

/** Un jour de l'école, à tant de jours de `depuis` (aujourd'hui par défaut). */
const jour = (decalage, depuis = aujourdhui()) => new Date(Date.parse(`${depuis}T12:00:00Z`) + decalage * 864e5).toISOString().slice(0, 10);
const MATIN = { date: jour(0), demi_journee: "matin" };

const enTantQue = async (compte, verbe, suite, corps) => (await loginAs(compte)).send(verbe, `/api/conventions-stage/${suite}`, corps);
const poserReferent = (id, compte) => enTantQue(admin, "post", `${id}/referent`, { referent_id_user: compte?.id_user ?? null });
const tirerLien = async (id) => (await enTantQue(admin, "post", `${id}/lien-suivi`)).body.jeton;
const lire = (jeton) => anonymous().get(`/api/suivi-stage/p/${jeton}`);
const declarer = (jeton, corps) => anonymous().put(`/api/suivi-stage/p/${jeton}/presences`).send(corps);

/** Une convention signée, sans référent. */
const creerSignee = async () => {
    const { id } = (await enTantQue(etudiant, "post", "", {
        entreprise: "Meridian Conseil", ville: "Rabat", poste: "Développeur web",
        missions: "Maintenance d'une plateforme de planning, du back-office à l'API et à ses tests.",
        date_debut: jour(-30), date_fin: jour(30),
        tuteur: { nom: "Nadia Alaoui", fonction: "Responsable technique", email: "n.alaoui@exemple.test" },
    })).body;
    await enTantQue(etudiant, "post", `${id}/depot`);
    expect((await enTantQue(admin, "post", `${id}/signature`)).status).toBe(200);
    return id;
};
const suivie = async () => {
    const id = await creerSignee();
    await poserReferent(id, referent);
    return { id, jeton: await tirerLien(id) };
};

beforeAll(async () => {
    await resetDatabase();
    admin = await createUser("admin");
    referent = await createUser("enseignant");
    successeur = await createUser("enseignant");
    etudiant = await createUser("etudiant");
    await createPlanningFixture({ admin, enseignant: referent, etudiant });
});
afterAll(closeDatabase);
beforeEach(resetRateLimiters);

describe("ce que la page montre", () => {
    test("date, demi-journée et statut seulement ; une absence justifiée se lit « absent »", async () => {
        const { id, jeton } = await suivie();
        await enTantQue(referent, "post", `${id}/presences`, { ...MATIN, statut: "justifie", motif: "Motif prive" });
        const page = await lire(jeton);
        expect(page.status).toBe(200);
        expect(page.body.presences).toStrictEqual([{ ...MATIN, statut: "absent" }]);
        expect(page.body.taux).toEqual({ declarees: 1, presentes: 0, absences: 1, taux: 0 });
        expect(JSON.stringify(page.body)).not.toMatch(/Motif prive|motif|saisi_par|source|justifie/);
        // L'école garde le motif et son propre taux
        const ecole = (await (await loginAs(referent)).get(`/api/conventions-stage/${id}/suivi`)).body;
        expect(ecole.presences[0]).toMatchObject({ statut: "justifie", motif: "Motif prive", saisi_par: referent.id_user });
        expect(ecole.taux.taux).toBe(100);
    });

    test("la réponse à une déclaration suit la même liste", async () => {
        const { jeton } = await suivie();
        const depot = await declarer(jeton, { ...MATIN, statut: "justifie", motif: "Motif prive" });
        expect(depot.status).toBe(201);
        expect(depot.body).toStrictEqual({ presence: { ...MATIN, statut: "absent" }, creee: true });
    });
});

describe("l'école a le dernier mot", () => {
    test.each([["le référent", () => referent, "referent"], ["l'administration", () => admin, "admin"]])("une demi-journée notée par %s ne se remplace pas", async (_nom, compte, source) => {
        const { id, jeton } = await suivie();
        await enTantQue(compte(), "post", `${id}/presences`, { ...MATIN, statut: "absent" });
        const refus = await declarer(jeton, { ...MATIN, statut: "present" });
        expect(refus.status).toBe(409);
        expect(refus.body.code).toBe("PRESENCE_NOTEE_PAR_ECOLE");
        const lignes = await PresenceStage.findAll({ where: { id_convention: id } });
        expect(lignes).toHaveLength(1);
        expect(lignes[0]).toMatchObject({ statut: "absent", source });
    });

    test("le tuteur corrige la sienne ; corrigée par l'école, elle ne lui appartient plus", async () => {
        const { id, jeton } = await suivie();
        await declarer(jeton, { ...MATIN, statut: "present" });
        const correction = await declarer(jeton, { ...MATIN, statut: "absent" });
        expect([correction.status, correction.body.creee]).toEqual([201, false]);
        const ecole = await enTantQue(referent, "post", `${id}/presences`, { ...MATIN, statut: "present" });
        expect([ecole.status, ecole.body.presence.source]).toEqual([201, "referent"]);
        expect((await declarer(jeton, { ...MATIN, statut: "absent" })).status).toBe(409);
        expect(await PresenceStage.count({ where: { id_convention: id } })).toBe(1);
    });

    test("le tuteur déclare du lundi de la semaine en cours à aujourd'hui ; avant et après, refus", async () => {
        const { id, jeton } = await suivie();
        const refus = await declarer(jeton, { ...MATIN, date: jour(1), statut: "present" });
        expect([refus.status, refus.body.code]).toEqual([400, "PRESENCE_A_VENIR"]);
        // Le lundi existe toujours, même quand aujourd'hui en est un
        const lundi = semaineEnCours(aujourdhui()).debut;
        const ancien = await declarer(jeton, { ...MATIN, date: jour(-1, lundi), statut: "present" });
        expect([ancien.status, ancien.body.code]).toEqual([400, "PRESENCE_HORS_SEMAINE"]);
        expect(await PresenceStage.count({ where: { id_convention: id } })).toBe(0);
        expect((await declarer(jeton, { ...MATIN, date: lundi, statut: "present" })).status).toBe(201);
        // L'école, elle, corrige une semaine passée
        expect((await enTantQue(referent, "post", `${id}/presences`, { ...MATIN, date: jour(-1, lundi), statut: "present" })).status).toBe(201);
    });
});

describe("changer de référent", () => {
    test("coupe le lien, le dit à l'administration, et le nouveau lien marche", async () => {
        const { id, jeton } = await suivie();
        const change = await poserReferent(id, successeur);
        expect(change.body).toMatchObject({ lien_coupe: true, referent: { id: successeur.id_user }, suivi: { lien: { actif: false, jeton: null } } });
        const coupe = await lire(jeton);
        expect([coupe.status, coupe.body.code]).toEqual([404, "JETON_INVALIDE"]);
        expect((await declarer(jeton, { ...MATIN, statut: "present" })).status).toBe(404);
        const nouveau = await tirerLien(id);
        expect((await lire(nouveau)).status).toBe(200);
        expect((await lire(jeton)).status).toBe(404);
    });

    test("le retirer coupe aussi ; le garder ou désigner le premier ne coupe rien", async () => {
        const { id, jeton } = await suivie();
        expect((await poserReferent(id, referent)).body.lien_coupe).toBe(false);
        expect((await lire(jeton)).status).toBe(200);
        expect((await poserReferent(id, null)).body.lien_coupe).toBe(true);
        expect((await lire(jeton)).status).toBe(404);

        const sansReferent = await tirerLien(id);
        expect((await poserReferent(id, successeur)).body.lien_coupe).toBe(false);
        expect((await lire(sansReferent)).status).toBe(200);
    });

    test("un référent refusé ne change rien au lien", async () => {
        const { id, jeton } = await suivie();
        expect((await poserReferent(id, etudiant)).status).toBe(400);
        expect((await lire(jeton)).status).toBe(200);
        expect((await ConventionStage.findByPk(id)).referent_id_user).toBe(referent.id_user);
    });
});
