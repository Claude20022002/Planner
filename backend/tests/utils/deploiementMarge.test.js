/** Vérifie le déploiement et le rapport sur un placement simulé et deux créneaux consécutifs. */
import { jest } from "@jest/globals";
import sequelize from "../../config/db.js";
import { Affectation, Creneau, Groupe, PlanningSnapshot, Salle, Users } from "../../models/index.js";
import { aCorriger } from "../../services/generation/timefold/rapport.js";

const avertissement = { code: "marge_capacite", bloquant: false, id_salle: 3, nom_salle: "Salle A", exces: 1, exces_pct: 2 };
const validerAffectation = jest.fn();
const regles = await import("../../services/planning/affectationRules.js");
jest.unstable_mockModule("../../services/planning/affectationRules.js", () => ({
    ...regles,
    retenirDansCache: jest.fn(),
    validerAffectation,
}));
const { deployerSemaineType } = await import("../../services/generation/timefold/deploiement.js");

const date = "2035-01-01";
const plages = [
    { heure_debut: "09:00", heure_fin: "10:00" },
    { heure_debut: "10:00", heure_fin: "11:00" },
].map((c, i) => ({ ...c, id_creneau: i + 1, rang: i + 1, jour_semaine: "lundi", regime: "initiale", variante: "normale" }));
const deploiement = {
    periode: { date_debut: date, date_fin: date, nb_semaines: 1 },
    placements: [{ id: "e1-1", salleId: 3, creneauId: 1 }],
    index: { "e1-1": { id_enseignement: 1, id_cours: 1, id_groupe: 1, id_user_enseignant: 1, module: "Algèbre", type: "CM", heures_prevues: 2, longueur: 2 } },
    user: { id_user: 2 },
    libelle: "Planning de test",
};

beforeEach(() => {
    jest.spyOn(sequelize, "transaction").mockImplementation((ecrire) => ecrire({ LOCK: { UPDATE: "UPDATE" } }));
    jest.spyOn(Creneau, "findAll").mockResolvedValue(plages);
    for (const modele of [Salle, Users, Groupe]) jest.spyOn(modele, "findAll").mockResolvedValue([]);
    jest.spyOn(Affectation, "update").mockResolvedValue([0]);
    jest.spyOn(Affectation, "bulkCreate").mockResolvedValue([]);
    jest.spyOn(PlanningSnapshot, "create").mockResolvedValue({ id_snapshot: 5, update: jest.fn() });
});
afterEach(() => jest.restoreAllMocks());

test("deux créneaux créés dans la marge donnent un seul dépassement dans le rapport", async () => {
    validerAffectation.mockResolvedValue({ violations: [avertissement] });
    const resultat = await deployerSemaineType(deploiement);
    expect(resultat.creees).toBe(2);
    expect(Affectation.bulkCreate.mock.calls[0][0].map((s) => s.id_creneau)).toEqual([1, 2]);
    expect(resultat.enseignements[0].depassements).toEqual([{ date, id_salle: 3, nom_salle: "Salle A", creneaux: [1, 2], exces: 1, exces_pct: 2 }]);
    expect(aCorriger(resultat)).toEqual([{
        type: "marge_capacite",
        texte: "Algèbre (CM), séance du 2035-01-01 en Salle A : 1 place de trop (2 %), dans la marge autorisée.",
        lien: "/gestion/enseignements?enseignement=1",
    }]);
});

test("un second créneau bloqué exclut toute la séance du rapport de dépassements", async () => {
    validerAffectation.mockImplementation(async (s) => ({
        violations: s.id_creneau === 1 ? [avertissement] : [avertissement, { code: "evenement", bloquant: true, message: "Férié" }],
    }));
    const resultat = await deployerSemaineType(deploiement);
    expect(resultat.creees).toBe(0);
    expect(Affectation.bulkCreate).not.toHaveBeenCalled();
    expect(resultat.enseignements[0]).toMatchObject({ sautees: [{ date, raisons: ["evenement"], message: "Férié" }] });
    expect(resultat.enseignements[0]).not.toHaveProperty("depassements");
    expect(aCorriger(resultat).map((p) => p.type)).toEqual(["incomplet"]);
});
