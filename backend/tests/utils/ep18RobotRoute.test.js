import { jeuParCode, modesDuJeu } from "../../../shared/jeux/catalogue.js";
import { SIMULATIONS } from "../../../shared/simulations/catalogue.js";

/** EP-18 : seul Robot Route déclare le mode collectif parmi les simulations. */
describe("EP-18 modes Robot Route", () => {
    test("robot-route accepte collectif ; les autres simulations restent individuelles", () => {
        expect(modesDuJeu(jeuParCode("robot-route"))).toEqual(expect.arrayContaining(["individuel", "collectif"]));
        const autres = SIMULATIONS.filter((j) => j.code !== "robot-route");
        for (const jeu of autres) {
            expect(modesDuJeu(jeu)).toEqual(["individuel"]);
        }
    });
});
