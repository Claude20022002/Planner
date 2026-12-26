/**
 * Lecture de la semaine du studio (EDT-09, P1-0 et relecture de l'équipe 6) : la validation de `vue`, `id` et
 * `semaine` (400, jamais 500) et la vue de l'école, qui ne lit que le lecteur posé par la garde du studio. Modèles et
 * services simulés : aucune base.
 */
import { jest } from "@jest/globals";

const jeuCompletDeLaSemaine = jest.fn(async () => ({ seances: [] }));
const libellesDeLEcole = jest.fn(async () => ({ salles: {} }));
const libellesDeLaSemaine = jest.fn(async () => ({}));
const modele = { findByPk: jest.fn(async () => ({})), primaryKeyAttribute: "id" };
jest.unstable_mockModule("../../models/index.js", () => ({ Enseignant: modele, Groupe: modele, Salle: modele }));
jest.unstable_mockModule("../../services/planning/studio/jeuComplet.js", () => ({ jeuCompletDeLaSemaine }));
jest.unstable_mockModule("../../services/planning/studio/libelles.js", () => ({ libellesDeLaSemaine, libellesDeLEcole }));
jest.unstable_mockModule("../../services/planning/studio/porteeVue.js", () => ({ DROIT_LECTURE: "planning.lire" }));
jest.unstable_mockModule("../../services/planning/studio/indicateurs.js", () => ({
    JOURS_MAX_INDICATEURS: 400, lireIndicateursStudio: jest.fn(), periodeTropLongue: jest.fn(),
}));
jest.unstable_mockModule("../../services/planning/studio/lots.js", () => ({
    appliquerLot: jest.fn(), dateValide: jest.fn(), LIMITE_OCTETS_LOT: 1, lotTropGrand: jest.fn(), validerCartes: jest.fn(),
}));

const { lireSemaine, validerVueSemaine } = await import("../../controllers/studioPlanificationController.js");

const reponse = () => {
    const res = { statusCode: 200, corps: null };
    res.status = (code) => { res.statusCode = code; return res; };
    res.json = (corps) => { res.corps = corps; return res; };
    return res;
};

beforeEach(() => jest.clearAllMocks());

test("vue de l'école : les libellés suivent le lecteur du studio, pas le compte entier", async () => {
    const lecteur = { id_user: 3, roles: ["resp_planification"] };
    const res = reponse();
    await lireSemaine({ vueStudio: { type: "ecole", id: null, semaine: "2035-01-09" }, lecteurStudio: lecteur, user: { id_user: 3, roles: ["autre"] } }, res);
    expect(res.statusCode).toBe(200);
    expect(libellesDeLEcole).toHaveBeenCalledWith(expect.anything(), lecteur, { droit: "planning.lire" });
});

test("vue de l'école sans lecteur du studio (garde absente) : refus, sans repli sur le compte", async () => {
    const res = reponse();
    await lireSemaine({ vueStudio: { type: "ecole", id: null, semaine: "2035-01-09" }, user: { id_user: 3, roles: ["admin"] } }, res);
    expect(res.statusCode).toBe(403);
    expect(libellesDeLEcole).not.toHaveBeenCalled();
    expect(jeuCompletDeLaSemaine).not.toHaveBeenCalled();
});

/** La validation seule : `next` appelé, ou la réponse 400. */
const valider = (query) => {
    const res = reponse();
    const next = jest.fn();
    const req = { query };
    validerVueSemaine(req, res, next);
    return { statut: next.mock.calls.length ? "suivant" : res.statusCode, vue: req.vueStudio };
};

test("date impossible ou mal formée : 400, jamais une erreur du serveur", () => {
    for (const semaine of ["2035-13-45", "2035-02-30", "2035-1-9", ""]) {
        expect(valider({ vue: "groupe", id: "4", semaine }).statut).toBe(400);
    }
    expect(valider({ vue: "groupe", id: "4", semaine: "2035-01-09" }).statut).toBe("suivant");
});

test("vue ou identifiant répétés dans l'adresse (tableaux) : 400, la vue reste un texte", () => {
    expect(valider({ vue: ["groupe"], id: "4", semaine: "2035-01-09" }).statut).toBe(400);
    expect(valider({ vue: ["ecole"], semaine: "2035-01-09" }).statut).toBe(400);
    expect(valider({ vue: "groupe", id: ["4"], semaine: "2035-01-09" }).statut).toBe(400);
    expect(valider({ vue: "groupe", id: "4", semaine: ["2035-01-09"] }).statut).toBe(400);
    const { statut, vue } = valider({ vue: "groupe", id: "4", semaine: "2035-01-09" });
    expect(statut).toBe("suivant");
    expect(vue).toEqual({ type: "groupe", id: 4, semaine: "2035-01-09" });
});
