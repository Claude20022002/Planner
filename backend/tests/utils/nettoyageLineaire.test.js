// Rôle : vérifier que le nettoyage des textes saisis reste en temps linéaire, appel par appel.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { avantNettoyage, sansBalises, sansPonctuationFinale, tropLongPourNettoyer } from "../../../shared/texte/sansBalises.js";
import { texteBrut } from "../../../shared/quiz/studio/types.js";
import { normaliser } from "../../../shared/quiz/studio/correction.js";
import { lireSujet } from "../../services/ia/consigne.js";
import { validerQuestion } from "../../services/ia/quiz.js";
import { corriger } from "../../services/quiz/devoirs.js";
import { noterQuestionAMain } from "../../services/studio/copies.js";
import { creerVoix } from "../../services/studio/iaGeneration.js";
import { planDImport } from "../../services/studio/natureQuestionnaire.js";
import { lireDescription, lireEtiquettes, lireTitre } from "../../services/studio/reglages.js";
import { modifierIdentite } from "../../services/etablissement/identite.js";

// 50 000 caractères : plusieurs secondes avec une expression quadratique, quelques millisecondes sinon.
const N = 50_000;
const CHEVRONS = "<".repeat(N);
const DUREE_MAX_MS = 200;

/** Durée d'un appel, synchrone ou non, erreur comprise. */
const duree = async (appel) => {
    const debut = performance.now();
    try {
        await appel();
    } catch {
        // Le refus est attendu pour les champs bornés : seule la durée compte ici.
    }
    return performance.now() - debut;
};

describe("Utilitaire de nettoyage", () => {
    test("retire les balises et garde le texte", () => {
        expect(sansBalises("<b>Titre</b> du <i>quiz</i>")).toBe("Titre du quiz");
        expect(sansBalises(null)).toBe("");
        expect(sansBalises(42)).toBe("42");
    });

    test("une balise coupée en deux ne se recompose pas", () => {
        expect(sansBalises("<a<b>y")).toBe("y");
        for (const entree of ["<scr<b>ipt>alert(1)</scr<i>ipt>", "<img<b> src=x onerror=alert(1)>"]) {
            expect(sansBalises(entree)).not.toMatch(/<script|<img/);
        }
    });

    test("même résultat que l'ancienne expression sur 5 000 chaînes tirées au hasard", () => {
        let graine = 20261224;
        const hasard = (n) => { graine = (graine * 1103515245 + 12345) % 2147483648; return graine % n; };
        const ancienne = new RegExp("<[^>" + "]*>", "g"); // motif scindé : le garde statique plus bas le cherche
        for (let k = 0; k < 5000; k += 1) {
            const x = Array.from({ length: hasard(41) }, () => "<> a/"[hasard(5)]).join("");
            expect(sansBalises(x)).toBe(x.replace(ancienne, ""));
        }
    });

    test("un million de chevrons est traité en temps linéaire", async () => {
        expect(await duree(() => sansBalises("<".repeat(1_000_000)))).toBeLessThan(DUREE_MAX_MS);
    });

    test("la marge vaut quatre fois le maximum du champ", () => {
        expect(tropLongPourNettoyer("a".repeat(800), 200)).toBe(false);
        expect(tropLongPourNettoyer("a".repeat(801), 200)).toBe(true);
        expect(avantNettoyage("a".repeat(5000), 1000)).toHaveLength(4000);
        expect(avantNettoyage(undefined, 10)).toBe("");
    });

    test("la ponctuation finale est retirée depuis la fin, en temps linéaire", async () => {
        expect(sansPonctuationFinale("Paris.!?")).toBe("Paris");
        expect(sansPonctuationFinale("a.b")).toBe("a.b");
        expect(sansPonctuationFinale("...")).toBe("");
        expect(await duree(() => sansPonctuationFinale(".".repeat(N) + "a"))).toBeLessThan(DUREE_MAX_MS);
    });
});

describe("Chaque appel reste rapide sur un texte piégé", () => {
    const enseignant = { id_user: 1, role: "enseignant" };

    test("types partagés : texteBrut", async () => {
        expect(texteBrut("<b>Énoncé</b>", 100)).toBe("Énoncé");
        expect(await duree(() => texteBrut(CHEVRONS, 100))).toBeLessThan(DUREE_MAX_MS);
        expect(texteBrut(CHEVRONS, 100)).toBeNull();
    });

    test("correction partagée : normaliser", async () => {
        expect(normaliser("  Paris ! ")).toBe("paris");
        expect(await duree(() => normaliser(".".repeat(N) + "a"))).toBeLessThan(DUREE_MAX_MS);
    });

    test("assistant IA : sujet et questions proposées", async () => {
        expect(lireSujet("<p>Les fractions</p>")).toBe("Les fractions");
        expect(await duree(() => lireSujet(CHEVRONS))).toBeLessThan(DUREE_MAX_MS);
        expect(() => lireSujet(CHEVRONS)).toThrow(RangeError);
        expect(await duree(() => validerQuestion({ question: CHEVRONS, reponses: [] }))).toBeLessThan(DUREE_MAX_MS);
    });

    test("devoirs : correction d'une réponse courte", async () => {
        const question = { type: "TEXT", answers: [{ answer: "<b>Paris</b>", case_sensitive: false }] };
        expect(corriger(question, "paris").juste).toBe(true);
        expect(await duree(() => corriger(question, CHEVRONS))).toBeLessThan(DUREE_MAX_MS);
    });

    test("copies : commentaire de la note à la main", async () => {
        const session = { questions: [{ id_question: 1, points: 2 }] };
        const tentative = () => ({ statut: "rendue", ordre: { questions: [1] }, corrections: {}, update: async function (champs) { Object.assign(this, champs); } });
        const notee = await noterQuestionAMain(session, tentative(), 1, { points: 1, commentaire: "<b>Bien</b>" });
        expect(notee.corrections[1].commentaire).toBe("Bien");
        expect(await duree(() => noterQuestionAMain(session, tentative(), 1, { points: 1, commentaire: CHEVRONS }))).toBeLessThan(DUREE_MAX_MS);
    });

    test("voix de synthèse : texte à lire", async () => {
        expect(await duree(() => creerVoix(enseignant, { texte: CHEVRONS.repeat(10) }))).toBeLessThan(DUREE_MAX_MS);
        await expect(creerVoix(enseignant, { texte: CHEVRONS.repeat(10) })).rejects.toMatchObject({ status: 400 });
    });

    test("import d'un questionnaire : titre de section", async () => {
        // Format technique des exports du studio, inchangé depuis la version 1.
        const donnees = { format: "hestim-studio-quiz", version: 2, nature: "questionnaire", sections: [{ titre: CHEVRONS }], questions: [] };
        expect(await duree(() => planDImport(donnees))).toBeLessThan(DUREE_MAX_MS);
        expect(() => planDImport(donnees)).toThrow("Section 1 : titre manquant ou trop long");
    });

    test("réglages du quiz : étiquettes, titre et description", async () => {
        expect(lireTitre("<b>Quiz</b> 1")).toBe("Quiz 1");
        expect(lireEtiquettes(["<i>Algèbre</i>"])).toEqual(["Algèbre"]);
        expect(lireDescription("<p>Révision</p>")).toBe("Révision");
        expect(await duree(() => lireTitre(CHEVRONS))).toBeLessThan(DUREE_MAX_MS);
        expect(await duree(() => lireEtiquettes([CHEVRONS]))).toBeLessThan(DUREE_MAX_MS);
        expect(await duree(() => lireDescription(CHEVRONS))).toBeLessThan(DUREE_MAX_MS);
        expect(() => lireTitre(CHEVRONS)).toThrow("200 caractères");
    });

    test("identité de l'école : adresse de réponse", async () => {
        const piege = `a@${".".repeat(N)}@`;
        expect(await duree(() => modifierIdentite({ adresse_reponse: piege }))).toBeLessThan(DUREE_MAX_MS);
        await expect(modifierIdentite({ adresse_reponse: piege })).rejects.toMatchObject({ status: 400 });
    });
});

describe("Aucune expression de nettoyage quadratique dans le code", () => {
    const racine = join(dirname(fileURLToPath(import.meta.url)), "../../..");
    const dossiers = ["backend/services", "backend/utils", "backend/controllers", "backend/routes", "shared", "mobile/src", "frontend/src"];
    const QUADRATIQUE = "<[^>]*>";

    const fichiers = (dossier) => readdirSync(dossier).flatMap((nom) => {
        const chemin = join(dossier, nom);
        if (nom === "node_modules") return [];
        if (statSync(chemin).isDirectory()) return fichiers(chemin);
        return /\.(m?js|jsx)$/.test(nom) && !/\.test\./.test(nom) ? [chemin] : [];
    });

    test("le motif « <[^>]*> » n'apparaît plus (studio, médias, sections, génération par l'IA compris)", () => {
        const trouves = dossiers.flatMap((d) => fichiers(join(racine, d)))
            .filter((f) => readFileSync(f, "utf8").includes(QUADRATIQUE))
            .map((f) => relative(racine, f));
        expect(trouves).toEqual([]);
    });
});
