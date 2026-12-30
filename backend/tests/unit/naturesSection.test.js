// Rôle : MOB-24, lot C : le site et le téléphone proposent exactement les natures que le serveur accepte.
import { NATURES_SECTION } from "../../../shared/cours/section.js";
import { TYPES_COMPOSANTE } from "../../config/referentiel.js";

test("les natures proposées sont celles du référentiel", () => {
    expect(NATURES_SECTION).toEqual(TYPES_COMPOSANTE);
});
