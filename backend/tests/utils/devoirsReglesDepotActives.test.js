import { REGLES_DEPOT_ACTIVES } from "../../../shared/fonctions.js";
import { exigerReglesDepotActives, reglesDepotActives } from "../../services/devoirs/reglesDepotActives.js";

// COU-17 : interrupteur des règles de dépôt
const ANCIEN = process.env.REGLES_DEPOT_ACTIVES;

afterEach(() => {
    if (ANCIEN === undefined) delete process.env.REGLES_DEPOT_ACTIVES;
    else process.env.REGLES_DEPOT_ACTIVES = ANCIEN;
});

test("éteint au départ, pour les écrans comme pour le serveur", () => {
    delete process.env.REGLES_DEPOT_ACTIVES;
    expect(REGLES_DEPOT_ACTIVES).toBe(false);
    expect(reglesDepotActives()).toBe(false);
    expect(exigerReglesDepotActives).toThrow(expect.objectContaining({ status: 503, code: "REGLES_DEPOT_FERMEES" }));
});

test("seule la valeur « true » l'ouvre", () => {
    process.env.REGLES_DEPOT_ACTIVES = "1";
    expect(reglesDepotActives()).toBe(false);
    process.env.REGLES_DEPOT_ACTIVES = "true";
    expect(exigerReglesDepotActives).not.toThrow();
});
