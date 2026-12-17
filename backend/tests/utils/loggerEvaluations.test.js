// Les journaux d'évaluation masquent le nom recherché et le contexte.
import { jest } from "@jest/globals";
import { requestLogger, urlMasquee } from "../../middleware/loggerMiddleware.js";

const recherche = "/api/evaluations/contextes/18/candidats?usage=mandat&q=Camille%20Fictive&page=2";

test("le journal HTTP remplace l'adresse des candidats par la route générique", () => {
    expect(urlMasquee(recherche)).toBe("/api/evaluations");
});

test("le journal de développement n'écrit ni la recherche ni les données de la requête", () => {
    const environnement = process.env.NODE_ENV;
    process.env.NODE_ENV = "development";
    const journal = jest.spyOn(console, "log").mockImplementation(() => {});
    const suite = jest.fn();
    try {
        requestLogger({ method: "GET", originalUrl: recherche, query: { q: "Camille Fictive" } }, {}, suite);
        expect(journal).toHaveBeenCalledWith("📥 GET /api/evaluations");
        expect(suite).toHaveBeenCalledTimes(1);
    } finally {
        journal.mockRestore();
        if (environnement == null) delete process.env.NODE_ENV;
        else process.env.NODE_ENV = environnement;
    }
});
