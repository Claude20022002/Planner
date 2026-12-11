/** Périodes du tableau de bord, calculées autour de la séance du jeu d’essai. */
import { anneeScolaire, DATE_SEANCE_ESSAI, decalerJour } from "./helpers/calendrierEssai.js";
import { resetDatabase, closeDatabase, createUser, createPlanningFixture, loginAs } from "./helpers/testApp.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { Affectation, AnneeUniversitaire } from "../../models/index.js";

/**
 * Statistiques : par défaut sur l'année universitaire en cours (les calculs ne lisent pas tout
 * l'historique), ou sur une autre année, toutes les années ou une période libre au choix.
 */

const anDernier = new Date(`${DATE_SEANCE_ESSAI}T00:00:00Z`);
anDernier.setUTCFullYear(anDernier.getUTCFullYear() - 1);
const dateAncienne = anDernier.toISOString().slice(0, 10);
const periodeAutour = (date) => ({
    date_debut: decalerJour(date, -7),
    date_fin: decalerJour(date, 7),
    annee: anneeScolaire(date),
});
const periodeEnCours = periodeAutour(DATE_SEANCE_ESSAI);
const periodeAncienne = periodeAutour(dateAncienne);
const creerAnnee = ({ annee, ...dates }, active) =>
    AnneeUniversitaire.create({ ...dates, libelle: annee, active });


let admin;
let enseignant;
let ancienne;
let direction;

beforeAll(async () => {
    await resetDatabase();
    admin = await createUser("admin");
    enseignant = await createUser("enseignant");
    const fixture = await createPlanningFixture({ admin, enseignant });
    await creerAnnee(periodeEnCours, true);
    ancienne = await creerAnnee(periodeAncienne, false);
    const { id_affectation, createdAt, updatedAt, ...seance } = fixture.affectation.toJSON();
    await Affectation.create({ ...seance, date_seance: dateAncienne });
    await Affectation.create({ ...seance, date_seance: decalerJour(dateAncienne, 7), statut: "annule" });
    direction = await loginAs(admin);
});
afterAll(closeDatabase);
beforeEach(resetRateLimiters);

const seances = async (query = "") => {
    const res = await direction.get(`/api/statistiques/dashboard${query}`);
    expect(res.status).toBe(200);
    return { total: res.body.resume.total_affectations, periode: res.body.periode };
};

describe("Périmètre des statistiques", () => {
    test("par défaut : l'année universitaire en cours", async () => {
        expect(await seances()).toEqual({ total: 1, periode: periodeEnCours });
    });

    test("une autre année, toutes les années, ou une période libre", async () => {
        expect(await seances(`?id_annee=${ancienne.id_annee}`)).toEqual({ total: 1, periode: periodeAncienne });
        // Toutes les années : les séances annulées restent exclues
        expect(await seances("?portee=tout")).toEqual({ total: 2, periode: null });
        expect((await seances(`?date_debut=${periodeAncienne.date_debut}&date_fin=${periodeAncienne.date_fin}`)).total).toBe(1);
        // Dates invalides : retour à l'année en cours
        expect((await seances("?date_debut=mars&date_fin=avril")).periode.annee).toBe(periodeEnCours.annee);
    });

    test("le même périmètre s'applique aux indicateurs ; année inconnue : 404 ; réservé à l'administration", async () => {
        const kpis = await direction.get(`/api/statistiques/kpis?id_annee=${ancienne.id_annee}`);
        expect(kpis.status).toBe(200);
        expect(kpis.body.periode).toMatchObject({ annee: periodeAncienne.annee });
        expect((await direction.get("/api/statistiques/dashboard?id_annee=999999")).status).toBe(404);
        expect((await (await loginAs(enseignant)).get("/api/statistiques/dashboard")).status).toBe(403);
    });
});
