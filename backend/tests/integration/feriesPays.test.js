/**
 * ADM-11 : le pays des jours fériés est un choix d'administration, vide au départ.
 * La génération suit ce choix, garde les événements déjà là, et deux appels
 * simultanés ne créent pas de doublon.
 */
import { resetDatabase, closeDatabase, createUser, loginAs, anonymous } from "./helpers/testApp.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { ConfigurationEtablissement, Evenement } from "../../models/index.js";
import { evenementsCalendrierPays } from "../../utils/feriesCalendrier.js";
import { oublierIdentite } from "../../services/etablissement/identite.js";

let admin;
let enseignant;
let etudiant;
let annee;

beforeAll(async () => {
    await resetDatabase();
    oublierIdentite();
    admin = await loginAs(await createUser("admin"));
    enseignant = await loginAs(await createUser("enseignant"));
    etudiant = await loginAs(await createUser("etudiant"));
});
afterAll(closeDatabase);
beforeEach(resetRateLimiters);

const creerAnnee = (libelle, date_debut, date_fin) =>
    admin.send("post", "/api/calendrier/annees", { libelle, date_debut, date_fin, active: false });

const compter = (evenement) =>
    Evenement.count({
        where: { titre: evenement.titre, type_evenement: evenement.type_evenement, date_debut: evenement.date_debut },
    });

describe("Choix du pays", () => {
    test("la colonne est vide, réservée à l'administration, et absente de la lecture publique", async () => {
        expect((await ConfigurationEtablissement.describe()).pays_feries.allowNull).toBe(true);
        expect((await ConfigurationEtablissement.findByPk(1)).pays_feries).toBeNull();
        expect((await anonymous().get("/api/etablissement")).body).not.toHaveProperty("pays_feries");
        expect((await enseignant.get("/api/etablissement/configuration")).status).toBe(403);
        const configuration = await admin.get("/api/etablissement/configuration");
        expect(configuration.body.pays_feries).toBeNull();
    });

    test.each(["fr", "DE", "MAR", " "])("refuse le code %s", async (pays) => {
        const res = await admin.send("put", "/api/etablissement", { pays_feries: pays });
        expect(res.status).toBe(400);
        expect(res.body.code).toBe("PAYS_FERIES_INVALIDE");
        expect((await admin.get("/api/etablissement/configuration")).body.pays_feries).toBeNull();
    });

    test("un enseignant ne change pas le pays", async () => {
        expect((await enseignant.send("put", "/api/etablissement", { pays_feries: "FR" })).status).toBe(403);
        expect((await ConfigurationEtablissement.findByPk(1)).pays_feries).toBeNull();
    });
});

describe("Génération", () => {
    test("sans pays, ou sans droit, la génération est refusée", async () => {
        const creee = await creerAnnee("2026-2027", "2026-09-01", "2027-07-15");
        expect(creee.status).toBe(201);
        annee = creee.body.annee;
        const refus = await admin.send("post", `/api/calendrier/annees/${annee.id_annee}/feries`);
        expect(refus.status).toBe(422);
        expect(refus.body.code).toBe("PAYS_FERIES_ABSENT");
        expect((await etudiant.send("post", `/api/calendrier/annees/${annee.id_annee}/feries`)).status).toBe(403);
        expect(await Evenement.count()).toBe(0);
    });

    test("le Maroc remplit l'année, une relance ne double pas, un événement saisi reste", async () => {
        const manuel = await admin.send("post", "/api/evenements", {
            titre: "Fermeture interne",
            date_debut: "2026-10-01",
            date_fin: "2026-10-01",
            type_evenement: "autre",
        });
        expect(manuel.status).toBe(201);
        expect((await admin.send("put", "/api/etablissement", { pays_feries: "MA" })).status).toBe(200);
        expect((await anonymous().get("/api/etablissement")).body).not.toHaveProperty("pays_feries");

        const premiere = await admin.send("post", `/api/calendrier/annees/${annee.id_annee}/feries`);
        expect(premiere.status).toBe(201);
        expect(premiere.body.crees).toBeGreaterThan(10);
        expect(premiere.body.a_confirmer).toBeGreaterThanOrEqual(3);
        const relance = await admin.send("post", `/api/calendrier/annees/${annee.id_annee}/feries`);
        expect(relance.body.crees).toBe(0);
        expect(await Evenement.count({ where: { titre: "Fermeture interne" } })).toBe(1);
        expect(await Evenement.count({ where: { titre: "Ramadan", date_confirmee: false } })).toBe(1);
    });

    test("changer de pays garde les événements et ajoute ceux du nouveau pays", async () => {
        const avant = await Evenement.count();
        expect((await admin.send("put", "/api/etablissement", { pays_feries: "FR" })).status).toBe(200);
        const france = await admin.send("post", `/api/calendrier/annees/${annee.id_annee}/feries`);
        expect(france.status).toBe(201);
        expect(france.body.crees).toBeGreaterThan(0);
        expect(await Evenement.count({ where: { titre: "Ramadan" } })).toBe(1);
        expect(await Evenement.count({ where: { titre: "Noël", date_debut: "2026-12-25" } })).toBe(1);
        expect(await Evenement.count({ where: { titre: "Fermeture interne" } })).toBe(1);
        expect(await Evenement.count()).toBeGreaterThan(avant);
    });

    test("une année hors couverture est refusée sans rien créer de plus", async () => {
        const hors = await creerAnnee("2025-2026", "2025-09-01", "2026-07-31");
        const avant = await Evenement.count();
        const res = await admin.send("post", `/api/calendrier/annees/${hors.body.annee.id_annee}/feries`);
        expect(res.status).toBe(422);
        expect(res.body.code).toBe("FERIES_HORS_COUVERTURE");
        expect(await Evenement.count()).toBe(avant);
    });

    test("deux générations simultanées du même pays ne doublonnent pas", async () => {
        const debut = "2027-09-01";
        const fin = "2028-06-30";
        const creee = await creerAnnee("2027-2028", debut, fin);
        const id = creee.body.annee.id_annee;
        expect((await admin.send("put", "/api/etablissement", { pays_feries: "MA" })).status).toBe(200);
        const attendus = evenementsCalendrierPays("MA", debut, fin);
        const [une, autre] = await Promise.all([
            admin.send("post", `/api/calendrier/annees/${id}/feries`),
            admin.send("post", `/api/calendrier/annees/${id}/feries`),
        ]);
        expect([une.status, autre.status]).toEqual([201, 201]);
        expect(une.body.crees + autre.body.crees).toBe(attendus.length);
        for (const evenement of attendus) expect(await compter(evenement)).toBe(1);
        expect((await admin.send("post", `/api/calendrier/annees/${id}/feries`)).body.crees).toBe(0);
    });

    test("revenir à aucun pays retire le choix et bloque une nouvelle génération", async () => {
        expect((await admin.send("put", "/api/etablissement", { pays_feries: "" })).status).toBe(200);
        expect((await admin.get("/api/etablissement/configuration")).body.pays_feries).toBeNull();
        const res = await admin.send("post", `/api/calendrier/annees/${annee.id_annee}/feries`);
        expect(res.status).toBe(422);
        expect(res.body.code).toBe("PAYS_FERIES_ABSENT");
        expect((await anonymous().get("/api/etablissement")).body).not.toHaveProperty("pays_feries");
    });
});
