// Vérifie le suivi de génération et son verrou avec un solveur et un stockage simulés.
import { jest } from "@jest/globals";

const liberer = jest.fn(async () => {});
const periode = { code: "S1" };
const probleme = { lecons: [{ id: "lecon-1" }], creneaux: [], salles: [], dureeSecondes: 60 };
const session = { id_generation_session: 1, update: jest.fn(async () => {}) };
const contexte = { sequelize: {} };

jest.unstable_mockModule("../../models/index.js", () => ({
    Filiere: {},
    GenerationSession: { create: async () => session },
    Periode: { findByPk: async () => periode },
}));
jest.unstable_mockModule("../../services/planning/enseignements.js", () => ({ ErreurMetier: Error }));
jest.unstable_mockModule("../../services/planning/structurePlanifiee.js", () => ({ prendreVerrouPlanning: async () => liberer }));
jest.unstable_mockModule("../../services/moteur/contraintes/avantGeneration.js", () => ({
    dateDesContraintes: () => undefined,
    preparerContraintes: async () => ({ compilees: [] }),
}));
jest.unstable_mockModule("../../services/moteur/contraintes/bilan.js", () => ({ bilanDesContraintes: jest.fn() }));
jest.unstable_mockModule("../../services/moteur/valeurs/validation.js", () => ({ exigerValeursCoherentes: async () => {} }));
jest.unstable_mockModule("../../services/moteur/valeurs/poidsDuSolveur.js", () => ({ lirePoidsDuSolveur: async () => ({}) }));
jest.unstable_mockModule("../../services/generation/timefold/probleme.js", () => ({
    construireProbleme: async () => ({ probleme, index: {}, exclus: [], periode }),
    pourLeSolveur: (valeur) => valeur,
}));
jest.unstable_mockModule("../../services/generation/timefold/deploiement.js", () => ({ deployerSemaineType: jest.fn() }));
jest.unstable_mockModule("../../contexte/etablissement.js", () => ({ contexteCourant: () => contexte }));
jest.unstable_mockModule("../../services/generation/timefold/preuvesGeneration.js", () => ({
    preuvesCalcul: jest.fn(),
    preuvesPreparation: () => ({}),
    preuvesRefus: () => [],
}));

const { attendreGeneration, generationsEnCours, lancerGeneration } = await import("../../services/generation/timefold/generation.js");
const { deployerSemaineType } = await import("../../services/generation/timefold/deploiement.js");

afterEach(() => {
    jest.clearAllMocks();
    jest.restoreAllMocks();
});

test("un lancement refusé termine la session avec un code stable et rend le verrou", async () => {
    const transport = jest.spyOn(globalThis, "fetch")
        .mockResolvedValueOnce(Response.json({ id: "calcul-1" }))
        .mockResolvedValueOnce(Response.json({ id: "calcul-1", statut: "ARRET_DEMANDE" }))
        .mockRejectedValue(new Error("Transport de test indisponible"));
    jest.spyOn(console, "error").mockImplementation(() => {});

    await lancerGeneration({ id_periode: 1, dureeSecondes: 60, user: { id_user: 1 } });
    await attendreGeneration(session.id_generation_session);

    expect(generationsEnCours()).toBe(0);
    expect(liberer).toHaveBeenCalledTimes(1);
    expect(transport).toHaveBeenCalledTimes(2);
    expect(transport).toHaveBeenNthCalledWith(2, expect.stringMatching(/\/timetables\/calcul-1$/), expect.objectContaining({ method: "DELETE" }));
    expect(deployerSemaineType).not.toHaveBeenCalled();
    expect(session.update).toHaveBeenLastCalledWith(expect.objectContaining({
        status: "failed",
        config: expect.objectContaining({ code_erreur: "SOLVEUR_REPONSE_INVALIDE" }),
    }));
});
