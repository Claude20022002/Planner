// Rôle : la tolérance de retard de volume est lue (et non recopiée) par les problèmes du studio (EDT-09 P2, q. 8).
import { TOLERANCE_RETARD_HEURES } from "../../services/planning/suivi.js";

test("la tolérance de retard est exportée par suivi.js et vaut 3 h", () => {
    expect(TOLERANCE_RETARD_HEURES).toBe(3);
});
