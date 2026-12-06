import {
    anonymous,
    closeDatabase,
    createPlanningFixture,
    createUser,
    loginAs,
    resetDatabase,
} from "./helpers/testApp.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { Appartenir, JalonStage } from "../../models/index.js";

/**
 * Suivi d'un stage (STA-02, lot 2) : présence en entreprise et jalons, sans séance d'emploi du temps.
 * Trois chemins d'écriture, une seule règle — une demi-journée déclarée une fois, corrigée ensuite —
 * et un jeton de tuteur qui ne vaut que pour une convention.
 */

let admin;
let referent;
let intrus;
let etudiant;
let etudiant2;

const jour = (decalage) => new Date(Date.now() + decalage * 864e5).toISOString().slice(0, 10);

const conventionValide = (surcharge = {}) => ({
    entreprise: "Meridian Conseil",
    ville: "Rabat",
    poste: "Développeur web",
    missions: "Maintenance d'une plateforme de planning, du back-office à l'API et à ses tests.",
    date_debut: jour(-10),
    date_fin: jour(30),
    tuteur: { nom: "Nadia Alaoui", fonction: "Responsable technique", email: "n.alaoui@exemple.test", telephone: "+212 6 12 34 56 78" },
    ...surcharge,
});

/** Une convention signée par l'administration, comme après la revue du lot 1. */
const creerSignee = async (surcharge = {}) => {
    const creee = (await (await loginAs(etudiant)).send("post", "/api/conventions-stage", conventionValide(surcharge))).body;
    await (await loginAs(etudiant)).send("post", `/api/conventions-stage/${creee.id}/depot`);
    return (await (await loginAs(admin)).send("post", `/api/conventions-stage/${creee.id}/signature`)).body;
};

const poserReferent = async (id, user = referent) =>
    (await (await loginAs(admin)).send("post", `/api/conventions-stage/${id}/referent`, { referent_id_user: user.id_user })).body;

const declarer = async (id, corps, user = referent) =>
    (await (await loginAs(user)).send("post", `/api/conventions-stage/${id}/presences`, corps));

const suivi = async (id, user = admin) => (await (await loginAs(user)).get(`/api/conventions-stage/${id}/suivi`)).body;

beforeAll(async () => {
    await resetDatabase();
    admin = await createUser("admin");
    referent = await createUser("enseignant");
    intrus = await createUser("enseignant");
    etudiant = await createUser("etudiant");
    etudiant2 = await createUser("etudiant");
    const fixture = await createPlanningFixture({ admin, enseignant: referent, etudiant });
    await Appartenir.create({ id_user_etudiant: etudiant2.id_user, id_groupe: fixture.groupe.id_groupe });
});
afterAll(closeDatabase);
beforeEach(resetRateLimiters);

describe("Le référent déclare, l'apprenant lit", () => {
    test("le référent posé par l'administration déclare une demi-journée, l'apprenant la lit sans ressaisie", async () => {
        const convention = await creerSignee();
        const pose = await poserReferent(convention.id);
        expect(pose.referent).toMatchObject({ id: referent.id_user });

        const declaration = await declarer(convention.id, { date: jour(0), demi_journee: "matin", statut: "present" });
        expect(declaration.status).toBe(201);
        expect(declaration.body).toMatchObject({ creee: true, presence: { date: jour(0), demi_journee: "matin", statut: "present", source: "referent" } });
        expect(declaration.body.presence.saisi_par).toBe(referent.id_user);

        const lu = await suivi(convention.id, etudiant);
        expect(lu.presences).toHaveLength(1);
        expect(lu.taux).toEqual({ declarees: 1, presentes: 1, absences: 0, taux: 100 });
        // Le lien du tuteur ne sort pas pour l'apprenant : il n'a rien à en faire
        expect(lu.lien).toBeNull();
    });

    test("la seconde déclaration corrige la première au lieu de la doubler", async () => {
        const convention = await creerSignee();
        await poserReferent(convention.id);
        const corps = { date: jour(0), demi_journee: "apres_midi" };

        await declarer(convention.id, { ...corps, statut: "present" });
        const correction = await declarer(convention.id, { ...corps, statut: "absent" });

        expect(correction.status).toBe(201);
        expect(correction.body.creee).toBe(false);
        expect(correction.body.suivi.presences).toHaveLength(1);
        expect(correction.body.suivi.presences[0]).toMatchObject({ statut: "absent", demi_journee: "apres_midi" });
        expect(correction.body.suivi.taux).toMatchObject({ declarees: 1, absences: 1, taux: 0 });
    });

    test("une absence justifiée sans motif est refusée, avec son code", async () => {
        const convention = await creerSignee();
        await poserReferent(convention.id);
        const refus = await declarer(convention.id, { date: jour(0), demi_journee: "matin", statut: "justifie" });
        expect(refus.status).toBe(400);
        expect(refus.body.code).toBe("MOTIF_REQUIS");
    });

    test("une demi-journée hors des dates du stage est refusée", async () => {
        const convention = await creerSignee();
        await poserReferent(convention.id);
        const refus = await declarer(convention.id, { date: jour(-60), demi_journee: "matin", statut: "present" });
        expect(refus.status).toBe(400);
        expect(refus.body.code).toBe("PRESENCE_STAGE_INVALIDE");
    });

    test("une convention non signée ne se suit pas : on ne constate pas un stage non commencé", async () => {
        const brouillon = (await (await loginAs(etudiant)).send("post", "/api/conventions-stage", conventionValide())).body;
        const refus = await declarer(brouillon.id, { date: jour(0), demi_journee: "matin", statut: "present" }, admin);
        expect(refus.status).toBe(409);
        expect(refus.body.code).toBe("CONVENTION_NON_SIGNEE");
    });

    test("l'apprenant lit son suivi mais ne déclare pas", async () => {
        const convention = await creerSignee();
        const refus = await declarer(convention.id, { date: jour(0), demi_journee: "matin", statut: "present" }, etudiant);
        expect(refus.status).toBe(403);
    });

    test("l'apprenant ne lit pas le suivi d'un autre : 404, jamais 403", async () => {
        const convention = await creerSignee();
        const refus = await (await loginAs(etudiant2)).get(`/api/conventions-stage/${convention.id}/suivi`);
        expect(refus.status).toBe(404);
    });

    test("un enseignant qui n'est ni référent ni responsable de la filière ne voit pas la convention", async () => {
        const convention = await creerSignee();
        await poserReferent(convention.id);
        const refus = await (await loginAs(intrus)).get(`/api/conventions-stage/${convention.id}/suivi`);
        expect(refus.status).toBe(404);
    });

    test("seule l'administration pose le référent, et ce référent doit être un enseignant", async () => {
        const convention = await creerSignee();
        const refusRole = await (await loginAs(referent)).send("post", `/api/conventions-stage/${convention.id}/referent`, { referent_id_user: referent.id_user });
        expect(refusRole.status).toBe(403);

        const refusType = await (await loginAs(admin)).send("post", `/api/conventions-stage/${convention.id}/referent`, { referent_id_user: etudiant.id_user });
        expect(refusType.status).toBe(400);
        expect(refusType.body.code).toBe("REFERENT_INVALIDE");
    });
});

describe("Le lien du tuteur", () => {
    test("le jeton ouvre la page et la saisie, sans compte, et ne montre que le nécessaire", async () => {
        const convention = await creerSignee();
        await poserReferent(convention.id);
        const lien = (await (await loginAs(admin)).send("post", `/api/conventions-stage/${convention.id}/lien-suivi`)).body;

        expect(lien.jeton).toMatch(/^[0-9a-f]{32}$/);

        const page = await anonymous().get(`/api/suivi-stage/p/${lien.jeton}`);
        expect(page.status).toBe(200);
        expect(page.body.convention.etudiant).toMatch(/^\S+ \S\.$/);
        expect(JSON.stringify(page.body.convention)).not.toMatch(/id_user|email|telephone/);

        const depot = await anonymous()
            .put(`/api/suivi-stage/p/${lien.jeton}/presences`)
            .send({ date: jour(0), demi_journee: "apres_midi", statut: "present" });
        expect(depot.status).toBe(201);
        expect(depot.body).toMatchObject({ creee: true, presence: { source: "tuteur" } });
        expect(depot.body.presence.saisi_par).toBeNull();

        const apres = await suivi(convention.id);
        expect(apres.presences).toHaveLength(1);
        expect(apres.presences[0]).toMatchObject({ source: "tuteur", demi_journee: "apres_midi" });
    });

    test("un jeton révoqué et un jeton inventé rendent exactement la même réponse", async () => {
        const convention = await creerSignee();
        await poserReferent(convention.id);
        const lien = (await (await loginAs(admin)).send("post", `/api/conventions-stage/${convention.id}/lien-suivi`)).body;

        await (await loginAs(admin)).send("delete", `/api/conventions-stage/${convention.id}/lien-suivi`);

        const revoque = await anonymous().get(`/api/suivi-stage/p/${lien.jeton}`);
        const invente = await anonymous().get(`/api/suivi-stage/p/${"a".repeat(32)}`);
        expect(revoque.status).toBe(404);
        expect(invente.status).toBe(404);
        expect(revoque.body).toEqual(invente.body);
        expect(revoque.body.code).toBe("JETON_INVALIDE");

        // La saisie par un jeton révoqué est fermée aussi
        const depot = await anonymous()
            .put(`/api/suivi-stage/p/${lien.jeton}/presences`)
            .send({ date: jour(0), demi_journee: "matin", statut: "present" });
        expect(depot.status).toBe(404);
    });

    test("le jeton d'une convention n'écrit jamais dans l'autre", async () => {
        const premiere = await creerSignee();
        const seconde = await creerSignee({ entreprise: "Autre Maison" });
        await poserReferent(premiere.id);
        const lien = (await (await loginAs(admin)).send("post", `/api/conventions-stage/${premiere.id}/lien-suivi`)).body;

        await anonymous()
            .put(`/api/suivi-stage/p/${lien.jeton}/presences`)
            .send({ date: jour(0), demi_journee: "matin", statut: "present" });

        expect((await suivi(premiere.id)).presences).toHaveLength(1);
        expect((await suivi(seconde.id)).presences).toHaveLength(0);
    });

    test("tirer un second lien périme le premier", async () => {
        const convention = await creerSignee();
        await poserReferent(convention.id);
        const premier = (await (await loginAs(admin)).send("post", `/api/conventions-stage/${convention.id}/lien-suivi`)).body;
        const second = (await (await loginAs(admin)).send("post", `/api/conventions-stage/${convention.id}/lien-suivi`)).body;

        expect(second.jeton).not.toBe(premier.jeton);
        expect((await anonymous().get(`/api/suivi-stage/p/${premier.jeton}`)).status).toBe(404);
        expect((await anonymous().get(`/api/suivi-stage/p/${second.jeton}`)).status).toBe(200);
    });
});

describe("Les jalons", () => {
    test("un jalon par type, daté par le serveur, et le second passage corrige le premier", async () => {
        const convention = await creerSignee();
        await poserReferent(convention.id);

        const premier = await (await loginAs(referent)).send("post", `/api/conventions-stage/${convention.id}/jalons/mi_parcours`, {
            prevu_le: jour(-2),
            commentaire: "Visite sur place",
        });
        expect(premier.status).toBe(200);
        expect(premier.body.jalon).toMatchObject({ type: "mi_parcours", prevu_le: jour(-2), commentaire: "Visite sur place" });
        expect(premier.body.jalon.fait_le).not.toBeNull();
        // Fait : le retard affiché disparaît au moment de la validation
        expect(premier.body.jalon.en_retard).toBe(false);

        const second = await (await loginAs(referent)).send("post", `/api/conventions-stage/${convention.id}/jalons/mi_parcours`, {
            commentaire: "Visite décalée",
        });
        expect(second.body.suivi.jalons).toHaveLength(1);
        expect(second.body.suivi.jalons[0].commentaire).toBe("Visite décalée");
    });

    test("les trois jalons du module cohabitent, un type inconnu est refusé", async () => {
        const convention = await creerSignee();
        await poserReferent(convention.id);

        for (const type of ["demarrage", "mi_parcours", "bilan"]) {
            const pose = await (await loginAs(referent)).send("post", `/api/conventions-stage/${convention.id}/jalons/${type}`);
            expect(pose.status).toBe(200);
        }
        expect((await suivi(convention.id)).jalons.map((jalon) => jalon.type).sort()).toEqual(["bilan", "demarrage", "mi_parcours"]);

        const inconnu = await (await loginAs(referent)).send("post", `/api/conventions-stage/${convention.id}/jalons/soutenance`);
        expect(inconnu.status).toBe(400);
        expect(inconnu.body.code).toBe("JALON_INVALIDE");
    });

    test("un jalon prévu et non fait s'affiche en retard, sans rien bloquer", async () => {
        const convention = await creerSignee();
        await poserReferent(convention.id);
        await JalonStage.create({ id_convention: convention.id, type: "demarrage", prevu_le: jour(-5) });

        const lu = await suivi(convention.id);
        expect(lu.jalons).toHaveLength(1);
        expect(lu.jalons[0]).toMatchObject({ type: "demarrage", prevu_le: jour(-5), fait_le: null, en_retard: true });
        // Le retard n'empêche pas de déclarer la présence du jour
        expect((await declarer(convention.id, { date: jour(0), demi_journee: "matin", statut: "present" })).status).toBe(201);
    });
});
