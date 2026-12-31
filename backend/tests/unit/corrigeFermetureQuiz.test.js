// Rôle : quand le corrigé d'un quiz fait seul s'ouvre, ce que l'étudiant en lit, et les règles de la date de fermeture, sans base de données.
import { jest } from "@jest/globals";
import { createRateLimiter } from "../../middleware/rateLimiterMiddleware.js";
import { GRACE_MS } from "../../services/studio/copies.js";
import { lectureDeLaCopie, ligneDHistorique, passationFinie, quizFerme, resultatDeLaCopie } from "../../services/studio/corrige.js";
import { changementsDe, echeanceDe, lireDemande } from "../../services/studio/fermeture.js";

const T = new Date("2027-01-12T18:00:00Z");
const dans = (ms) => new Date(T.getTime() + ms);
const MINUTE = 60 * 1000;

const QUESTION = { id_question: 11, type: "choix_unique", enonce: "Port de SSH ?", points: 1, explication: "Le port 22.", donnees: { options: [{ id: "o1", texte: "21" }, { id: "o2", texte: "22" }], bonne: "o2" } };
const session = (champs = {}, reglages = {}) => ({ statut: "ouverte", fermeture: null, ouverture: null, essai: false, mode: "rythme", questions: [QUESTION], ...champs, reglages: { correction: "fin", duree_min: 0, seuil_reussite: 70, notation_partielle: true, tentatives_max: 1, ...reglages } });
const COPIE = { statut: "rendue", points: 1, max: 1, pourcentage: 100, complet: true, ordre: { questions: [11] }, reponses: { 11: "o2" }, corrections: { 11: { points: 1, max: 1, statut: "juste", commentaire: "Bien vu" } } };

describe("Fermeture et ouverture du corrigé", () => {
    test("on ne commence plus à la date ; le corrigé attend la marge du dernier enregistrement", () => {
        const s = session({ fermeture: T });
        expect([quizFerme(s, dans(-1)), quizFerme(s, T)]).toEqual([false, true]);
        expect([passationFinie(s, T), passationFinie(s, dans(GRACE_MS)), passationFinie(s, dans(GRACE_MS + 1))]).toEqual([false, false, true]);
        expect(passationFinie(session({ statut: "fermee" }), T)).toBe(true);
        expect(passationFinie(session(), T)).toBe(false);
    });

    test.each([
        ["immediate", "corrige", "corrige"],
        ["fin", "note", "corrige"],
        ["score", "note", "note"],
        ["jamais", "rien", "rien"],
    ])("réglage « %s » : %s quand le quiz est ouvert, %s quand il est fermé", (correction, ouvert, ferme) => {
        expect(lectureDeLaCopie(session({}, { correction }), T)).toBe(ouvert);
        expect(lectureDeLaCopie(session({ statut: "fermee" }, { correction }), T)).toBe(ferme);
        // L'aperçu du prof montre toujours le corrigé
        expect(lectureDeLaCopie(session({ essai: true }, { correction }), T)).toBe("corrige");
    });

    test("quiz ouvert, une seule tentative : la note totale et l'heure du corrigé, rien d'autre", () => {
        expect(resultatDeLaCopie(session({ fermeture: dans(MINUTE) }), COPIE, T)).toEqual({ mode: "fin", points: 1, max: 1, pourcentage: 100, complet: true, reussi: true, corrige_ouvert: false, corrige_le: dans(MINUTE) });
        expect(resultatDeLaCopie(session(), COPIE, T).corrige_le).toBeNull();
        expect(resultatDeLaCopie(session({}, { correction: "score" }), COPIE, T)).toEqual({ mode: "score", points: 1, max: 1, pourcentage: 100, complet: true, reussi: true });
        expect(resultatDeLaCopie(session({}, { correction: "jamais" }), COPIE, T)).toEqual({ mode: "jamais" });
    });

    test("quiz fermé : bonne réponse, explication et commentaire ; rouvert, ils disparaissent", () => {
        const ferme = resultatDeLaCopie(session({ statut: "fermee" }), COPIE, T);
        expect(ferme).toMatchObject({ corrige_ouvert: true, detail: [{ id_question: 11, statut: "juste", bonne_reponse: "o2", explication: "Le port 22.", commentaire: "Bien vu" }] });
        expect(resultatDeLaCopie(session({ statut: "ouverte" }), COPIE, T)).not.toHaveProperty("detail");
        expect(resultatDeLaCopie(session({ essai: true }, { correction: "jamais" }), COPIE, T)).toMatchObject({ mode: "fin", corrige_ouvert: true });
    });

    test("l'historique dit « corrigé ouvert » pour le seul réglage qui l'ouvre à la fermeture", () => {
        const ferme = { statut: "fermee" };
        expect(ligneDHistorique(session(ferme), COPIE, T).corrige_ouvert).toBe(true);
        expect(ligneDHistorique(session(), COPIE, T).corrige_ouvert).toBe(false);
        expect(ligneDHistorique(session(ferme, { correction: "immediate" }), COPIE, T).corrige_ouvert).toBe(false);
        expect(ligneDHistorique(session(ferme, { correction: "jamais" }), COPIE, T)).toEqual({});
        expect(ligneDHistorique(session(ferme), { ...COPIE, statut: "en_cours" }, T)).toEqual({});
    });
});

describe("Heure de fin d'une copie", () => {
    test("la plus proche entre la durée du quiz et la fermeture, ou aucune", () => {
        const debut = T;
        expect(echeanceDe(session(), debut)).toBeNull();
        expect(echeanceDe(session({}, { duree_min: 30 }), debut)).toEqual(dans(30 * MINUTE));
        expect(echeanceDe(session({ fermeture: dans(10 * MINUTE) }), debut)).toEqual(dans(10 * MINUTE));
        expect(echeanceDe(session({ fermeture: dans(10 * MINUTE) }, { duree_min: 30 }), debut)).toEqual(dans(10 * MINUTE));
        // Date repoussée : le temps gagné ne dépasse jamais la durée du quiz
        expect(echeanceDe(session({ fermeture: dans(90 * MINUTE) }, { duree_min: 30 }), debut)).toEqual(dans(30 * MINUTE));
    });
});

describe("Demande du prof : fermer, rouvrir, changer la date", () => {
    const refus = (fn) => {
        try {
            fn();
        } catch (erreur) {
            return [erreur.status, erreur.code ?? null];
        }
        return null;
    };

    test.each([
        ["un champ en trop", { statut: "fermee", id_user: 4 }],
        ["une liste", ["fermee"]],
        ["un statut inconnu", { statut: "ouvert" }],
        ["un statut nul", { statut: null }],
        ["une date illisible", { fermeture: "demain" }],
        ["une date vide", { fermeture: "" }],
        ["une date sans fuseau", { fermeture: "2027-01-20T10:00" }],
        ["un jour impossible", { fermeture: "2027-13-40T10:00:00Z" }],
        ["un nombre", { fermeture: 1800000000000 }],
    ])("refuse %s", (_, corps) => {
        expect(refus(() => lireDemande(corps))).toEqual([400, null]);
    });

    test("lit une date avec son fuseau, et « sans date »", () => {
        expect(lireDemande({ statut: "ouverte", fermeture: "2027-01-20T10:00:00.000Z" })).toEqual({ statut: "ouverte", fermeture: new Date("2027-01-20T10:00:00Z") });
        expect(lireDemande({ fermeture: null })).toEqual({ statut: undefined, fermeture: null });
        expect(lireDemande(undefined)).toEqual({ statut: undefined, fermeture: undefined });
    });

    test("rouvrir après la date demande une nouvelle date, ou « sans date »", () => {
        const passe = session({ statut: "fermee", fermeture: dans(-MINUTE) });
        expect(refus(() => changementsDe(passe, { statut: "ouverte" }, T))).toEqual([409, "FERMETURE_PASSEE"]);
        // Date passée sans que le prof ait fermé : même règle
        expect(refus(() => changementsDe({ ...passe, statut: "ouverte" }, { statut: "ouverte" }, T))).toEqual([409, "FERMETURE_PASSEE"]);
        expect(changementsDe(passe, { statut: "ouverte", fermeture: null }, T)).toEqual({ statut: "ouverte", fermeture: null });
        expect(changementsDe(passe, { statut: "ouverte", fermeture: dans(MINUTE) }, T)).toEqual({ statut: "ouverte", fermeture: dans(MINUTE) });
        expect(changementsDe({ ...passe, fermeture: dans(MINUTE) }, { statut: "ouverte" }, T)).toEqual({ statut: "ouverte" });
        expect(changementsDe({ ...passe, mode: "direct" }, { statut: "ouverte" }, T)).toEqual({ statut: "ouverte" });
    });

    test("refuse une date passée, ou avant l'ouverture", () => {
        expect(refus(() => changementsDe(session(), { fermeture: T }, T))).toEqual([400, null]);
        expect(refus(() => changementsDe(session({ ouverture: dans(5 * MINUTE) }), { fermeture: dans(2 * MINUTE) }, T))).toEqual([400, null]);
    });
});

describe("Limiteur d'essais", () => {
    test("`skipSuccessfulRequests` accepte une fonction de la requête", async () => {
        const retirer = jest.fn().mockResolvedValue();
        const magasin = { vider: async () => {}, compter: async () => ({ count: 1, reset: Date.now() + 1000 }), retirer };
        const limiteur = createRateLimiter({ magasin, max: 20, keyGenerator: () => "cle", skipSuccessfulRequests: (req) => req.debut });
        for (const [debut, statusCode] of [[true, 201], [true, 404], [false, 200]]) {
            const res = { statusCode, set: () => {}, send: () => {} };
            await limiteur({ debut }, res, () => {});
            res.send("");
        }
        expect(retirer).toHaveBeenCalledTimes(1);
    });
});
