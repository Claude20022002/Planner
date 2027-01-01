// Rôle : repères d'affichage et contrôle de forme d'une copie de quiz fait seul, sans base de données.
import { bonneReponse, corriger } from "../../../shared/quiz/studio/correction.js";
import { tirerOrdre } from "../../../shared/quiz/studio/vueEtudiant.js";
import { retourQuestion } from "../../services/studio/corrige.js";
import { lireEnvoi, lireReponse, questionDeLaCopie, reponseMontree, reponsesMontrees, tirerCopie } from "../../services/studio/reperes.js";
import { QUESTION, REPONDRE_JUSTE } from "../helpers/questionsDirect.js";

const REGLAGES = { melanger_questions: true, melanger_options: true };
const questions = Object.values(QUESTION);
const session = { questions, reglages: REGLAGES };
const copie = (champs = {}) => ({ ordre: tirerCopie(session), reponses: {}, ...champs });
/** Copie commencée avant les repères : le même tirage, sans la marque. */
const ancienne = () => {
    const { reperes: _, ...ordre } = tirerCopie(session);
    return { ordre, reponses: {} };
};
const JUSTE = { ...REPONDRE_JUSTE, reponse_libre: () => "Relie des réseaux" };
const refus = (action) => {
    try {
        action();
    } catch (e) {
        return e.status ?? e.statut ?? e.statusCode;
    }
    return null;
};

describe("Repères de la copie", () => {
    test.each(Object.keys(QUESTION))("%s : la bonne réponse, donnée d'après la copie affichée, est gardée juste", (type) => {
        for (const c of [copie(), copie(), ancienne()]) {
            const envoyee = JUSTE[type](questionDeLaCopie(c, QUESTION[type]));
            const gardee = lireReponse(c, QUESTION[type], envoyee);
            expect(corriger(QUESTION[type], gardee).statut).toBe(type === "reponse_libre" ? "a_corriger" : "juste");
            expect(reponseMontree(c, QUESTION[type], gardee)).toEqual(envoyee);
        }
    });

    test("les repères suivent l'ordre affiché, et la base garde les identifiants de la question", () => {
        const c = copie();
        expect(questionDeLaCopie(c, QUESTION.ordre).elements.map((e) => e.id)).toEqual(["r1", "r2", "r3", "r4"]);
        expect(questionDeLaCopie(c, QUESTION.association).droites.map((e) => e.id)).toEqual(["r1", "r2", "r3", "r4"]);
        expect(lireReponse(c, QUESTION.ordre, ["r1", "r2", "r3", "r4"])).toEqual(c.ordre.options[6].elements);
    });

    test("remise en ordre : à affichage égal, la même question quelle que soit la bonne réponse", () => {
        const textes = ["Physique", "Liaison", "Réseau"];
        const vue = (juste) => {
            const question = { ...QUESTION.ordre, donnees: { elements: juste.map((texte, i) => ({ id: `e${i + 1}`, texte })) } };
            const elements = textes.map((texte) => question.donnees.elements.find((e) => e.texte === texte).id);
            return questionDeLaCopie({ ordre: { reperes: true, options: { 6: { elements } } } }, question);
        };
        expect(vue(["Réseau", "Physique", "Liaison"])).toEqual(vue(["Liaison", "Réseau", "Physique"]));
    });

    test("association : à affichage égal, la même question quelle que soit la bonne réponse", () => {
        const affichees = ["22", "53", "80"];
        const vue = (droites) => {
            const paires = ["HTTP", "SSH", "DNS"].map((gauche, i) => ({ id: `p${i + 1}`, gauche, droite: droites[i] }));
            const tirage = { droites: affichees.map((texte) => paires.find((p) => p.droite === texte).id) };
            return questionDeLaCopie({ ordre: { reperes: true, options: { 7: tirage } } }, { ...QUESTION.association, donnees: { paires, distracteurs: [] } });
        };
        expect(vue(["80", "22", "53"])).toEqual(vue(["53", "80", "22"]));
    });

    test("deux éléments : les deux ordres sortent ; à partir de trois, jamais l'ordre juste", () => {
        const deux = { type: "ordre", donnees: { elements: [{ id: "e1" }, { id: "e2" }] } };
        expect([0, 0.9].map((v) => tirerOrdre(deux, {}, () => v).elements)).toEqual([["e2", "e1"], ["e1", "e2"]]);
        const trois = { type: "ordre", donnees: { elements: [{ id: "e1" }, { id: "e2" }, { id: "e3" }] } };
        expect(tirerOrdre(trois, {}, () => 0.99).elements).not.toEqual(["e1", "e2", "e3"]);
    });

    test("corrigé : la bonne réponse se lit avec les repères de la copie ; une copie d'avant garde les siens", () => {
        for (const type of ["ordre", "association"]) {
            const c = copie();
            const q = QUESTION[type];
            expect(retourQuestion(c, q, { statut: "juste" }).bonne_reponse).toEqual(JUSTE[type](questionDeLaCopie(c, q)));
            expect(retourQuestion(ancienne(), q, { statut: "juste" }).bonne_reponse).toEqual(bonneReponse(q));
        }
    });

    test("les réponses gardées reviennent telles que l'étudiant les a données", () => {
        const c = copie();
        c.reponses = { 6: lireReponse(c, QUESTION.ordre, ["r2", "r1", "r4", "r3"]), 5: "dns" };
        expect(reponsesMontrees(session, c)).toEqual({ 6: ["r2", "r1", "r4", "r3"], 5: "dns" });
    });
});

describe("Réponses refusées", () => {
    test.each([
        ["choix_unique", "option inconnue", "o9"],
        ["choix_multiple", "option en double", ["o1", "o1"]],
        ["vrai_faux", "mauvais type", "true"],
        ["numerique", "mauvais type", { valeur: 8 }],
        ["reponse_courte", "texte trop long", "a".repeat(301)],
        ["ordre", "repère inconnu", ["r1", "r2", "r3", "r9"]],
        ["ordre", "repère en double", ["r1", "r2", "r3", "r3"]],
        ["ordre", "identifiant de la question", ["e1", "e2", "e3", "e4"]],
        ["association", "ligne inconnue", { p9: "r1" }],
        ["association", "repère inconnu", { p1: "r9" }],
        ["association", "repère en double", { p1: "r1", p2: "r1" }],
        ["association", "identifiant de la question", { p1: "p1" }],
        ["texte_trous", "trou inconnu", { 3: "DNS" }],
        ["texte_trous", "texte trop long", { 1: "a".repeat(301) }],
        ["zone_image", "champ en trop", { x: 1, y: 1, juste: true }],
        ["reponse_libre", "plus long que la longueur réglée", "a".repeat(1501)],
        ["reponse_libre", "mauvais type", ["Relie des réseaux"]],
    ])("%s, %s : 400", (type, _cas, reponse) => {
        expect(refus(() => lireReponse(copie(), QUESTION[type], reponse))).toBe(400);
    });

    test("réponse démesurée : 413 ; null efface la réponse", () => {
        expect(refus(() => lireReponse(copie(), QUESTION.reponse_courte, "a".repeat(12001)))).toBe(413);
        expect(lireReponse(copie(), QUESTION.ordre, null)).toBeNull();
    });

    test.each([
        ["champ inconnu", { reponse: "o1", points: 1 }],
        ["marquee en texte", { marquee: "true" }],
        ["marquee vide", { marquee: null }],
        ["valider en nombre", { valider: 1 }],
        ["liste", []],
        ["texte", "o1"],
    ])("envoi, %s : 400", (_cas, corps) => {
        expect(refus(() => lireEnvoi(corps))).toBe(400);
    });

    test("envoi accepté : une réponse, une marque, une validation", () => {
        expect(lireEnvoi({ reponse: null, valider: true })).toEqual({ reponse: null, marquee: undefined, valider: true });
        expect(lireEnvoi({ marquee: false })).toEqual({ reponse: undefined, marquee: false, valider: false });
        expect(lireEnvoi(undefined)).toEqual({ reponse: undefined, marquee: undefined, valider: false });
    });
});
