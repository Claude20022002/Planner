/** Fournit le service HTTP de test ou capture les requêtes vers un moteur Java de recette. */
import http from "node:http";
import { jest } from "@jest/globals";

const JETON = "jeton-de-test-0123456789abcdef-0123";

/** SOLVER_MOTEUR_TEST sélectionne le moteur attendu sur SOLVER_URL. Sans lui, le service est simulé. */
export const creerRecetteSolveur = (placer) => {
    const moteur = process.env.SOLVER_MOTEUR_TEST;
    const problemes = [];
    let serveur;
    let espion;
    let configuration;

    const demarrer = async () => {
        configuration = { SOLVER_URL: process.env.SOLVER_URL, SOLVER_TOKEN: process.env.SOLVER_TOKEN };
        if (moteur !== undefined) {
            if (!["timefold", "noyau"].includes(moteur) || !configuration.SOLVER_URL || !configuration.SOLVER_TOKEN) {
                throw new Error("Recette Java : renseignez SOLVER_MOTEUR_TEST (timefold ou noyau), SOLVER_URL et SOLVER_TOKEN.");
            }
            const appeler = globalThis.fetch;
            const urlCalcul = `${configuration.SOLVER_URL.replace(/\/$/, "")}/timetables`;
            espion = jest.spyOn(globalThis, "fetch").mockImplementation((url, options) => {
                if (url === urlCalcul && options?.method === "POST") problemes.push(JSON.parse(options.body));
                return appeler(url, options);
            });
            return;
        }

        const resultats = new Map();
        serveur = http.createServer(async (req, res) => {
            const repondre = (code, donnees) => {
                res.writeHead(code, { "Content-Type": "application/json" });
                res.end(JSON.stringify(donnees));
            };
            if (req.headers["x-solver-token"] !== JETON) return repondre(401, {});
            if (req.method === "POST" && req.url === "/timetables") {
                let corps = "";
                req.setEncoding("utf8");
                for await (const bloc of req) corps += bloc;
                const probleme = JSON.parse(corps);
                problemes.push(probleme);
                const id = `calcul-${problemes.length}`;
                resultats.set(id, placer(probleme));
                return repondre(202, { id, dureeSecondes: probleme.dureeSecondes });
            }
            const id = req.url.match(/^\/timetables\/(.+)$/)?.[1];
            if (id && req.method === "GET") {
                return repondre(200, { id, statut: "NOT_SOLVING", secondes: 1, score: "0hard/0medium/-3soft", dur: 0, moyen: 0, souple: -3, lecons: resultats.get(id) ?? [], violations: [], leconsEnConflit: [] });
            }
            if (id && req.method === "DELETE") return repondre(200, { id, statut: "ARRET_DEMANDE" });
            return repondre(404, {});
        });
        await new Promise((resolve, reject) => serveur.once("error", reject).listen(0, "127.0.0.1", resolve));
        process.env.SOLVER_URL = `http://127.0.0.1:${serveur.address().port}`;
        process.env.SOLVER_TOKEN = JETON;
    };

    const fermer = async () => {
        espion?.mockRestore();
        if (serveur?.listening) await new Promise((resolve) => serveur.close(resolve));
        for (const [cle, valeur] of Object.entries(configuration ?? {})) {
            if (valeur === undefined) delete process.env[cle];
            else process.env[cle] = valeur;
        }
    };

    return { moteur, problemes, demarrer, fermer };
};
