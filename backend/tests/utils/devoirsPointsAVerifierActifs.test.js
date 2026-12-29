import { POINTS_A_VERIFIER_ACTIFS } from "../../../shared/fonctions.js";
import { exigerPointsAVerifierActifs, pointsAVerifierActifs } from "../../services/devoirs/pointsAVerifierActifs.js";

// COU-17 : interrupteur des points à vérifier
const ANCIEN = process.env.POINTS_A_VERIFIER_ACTIFS;

afterEach(() => {
    if (ANCIEN === undefined) delete process.env.POINTS_A_VERIFIER_ACTIFS;
    else process.env.POINTS_A_VERIFIER_ACTIFS = ANCIEN;
});

test("éteint au départ, pour les écrans comme pour le serveur", () => {
    delete process.env.POINTS_A_VERIFIER_ACTIFS;
    expect(POINTS_A_VERIFIER_ACTIFS).toBe(false);
    expect(pointsAVerifierActifs()).toBe(false);
    expect(exigerPointsAVerifierActifs).toThrow(expect.objectContaining({ status: 503, code: "POINTS_A_VERIFIER_FERMES" }));
});

test("seule la valeur « true » l'ouvre", () => {
    process.env.POINTS_A_VERIFIER_ACTIFS = "1";
    expect(pointsAVerifierActifs()).toBe(false);
    process.env.POINTS_A_VERIFIER_ACTIFS = "true";
    expect(exigerPointsAVerifierActifs).not.toThrow();
});
