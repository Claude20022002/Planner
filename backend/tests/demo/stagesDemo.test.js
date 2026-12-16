// Rôle : le jeu de démonstration des stages ne contient que des entreprises fictives, et aucun avis sur une entreprise absente des offres.
import { EXEMPLE } from "../../demo/stagesExemple.js";

describe("démo des stages", () => {
    test("chaque avis porte sur une entreprise des offres fictives (jamais un faux avis sur une entreprise réelle)", () => {
        const entreprises = new Set(EXEMPLE.offres.map((o) => o.entreprise));
        for (const avis of EXEMPLE.avis) expect(entreprises.has(avis.entreprise)).toBe(true);
    });

    test("les avis respectent les bornes du modèle (note de 1 à 5, texte de 20 caractères au moins)", () => {
        for (const avis of EXEMPLE.avis) {
            expect(avis.note).toBeGreaterThanOrEqual(1);
            expect(avis.note).toBeLessThanOrEqual(5);
            expect(avis.description.length).toBeGreaterThanOrEqual(20);
        }
    });

    test("ni courriel ni lien de candidature dans les exemples du dépôt", () => {
        expect(JSON.stringify(EXEMPLE)).not.toMatch(/@|https?:/);
    });
});
