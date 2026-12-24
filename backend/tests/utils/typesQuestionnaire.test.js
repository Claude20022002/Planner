import { CODES_TYPES, questionVide, validerQuestion } from "../../../shared/quiz/studio/types.js";
import { validerSelonNature, versionDExport } from "../../../shared/quiz/studio/typesQuestionnaire.js";

/**
 * QJE-14a : types d'un questionnaire (trois types nouveaux, anonymat, points ignorés, politique qje14).
 * Les dix types notés restent ceux de validerQuestion, que ce fichier ne remplace pas.
 */

const politique = { nature: "questionnaire", anonyme: false, politique: "qje14" };
const quiz = { nature: "quiz", anonyme: false, politique: "qje14" };
const options = (n = 3) => Array.from({ length: n }, (_, i) => ({ id: `o${i + 1}`, texte: `Option ${i + 1}` }));
const enonce = "Énoncé de la question";

const noter = (type, donnees, extra = {}) => validerQuestion({ type, enonce, points: 2, donnees, ...extra });

const QUESTIONS_NOTEES = {
    choix_unique: () => noter("choix_unique", { options: options(), bonne: "o2" }),
    choix_multiple: () => noter("choix_multiple", { options: options(), bonnes: ["o1"] }),
    vrai_faux: () => noter("vrai_faux", { reponse: true }),
    reponse_courte: () => noter("reponse_courte", { acceptees: ["routeur"] }),
    numerique: () => noter("numerique", { valeur: 3, tolerance: 0, unite: "ms" }),
    texte_trous: () => noter("texte_trous", { texte: "La commande {{1}}.", trous: [{ id: "1", acceptees: ["show"] }] }),
    association: () => noter("association", { paires: [{ gauche: "HTTP", droite: "80" }, { gauche: "SSH", droite: "22" }] }),
    ordre: () => noter("ordre", { elements: ["Un", "Deux", "Trois"] }),
    zone_image: () => noter("zone_image", { zones: [{ x: 10, y: 10, l: 20, h: 20 }] }, { id_media: 3 }),
    reponse_libre: () => noter("reponse_libre", { corrige: "OSPF et BGP" }),
};

describe("Questionnaire : trois types", () => {
    test("échelle, grille et liste déroulante", () => {
        const echelle = validerSelonNature({ type: "echelle_lineaire", enonce, donnees: { minimum: 1, maximum: 5, libelle_min: "Peu", libelle_max: "Très" } }, politique);
        expect(echelle.ok).toBe(true);
        expect(echelle.question.donnees).toEqual({ minimum: 1, maximum: 5, libelle_min: "Peu", libelle_max: "Très" });
        expect(echelle.question.points).toBe(0);

        const grille = validerSelonNature({
            type: "grille_choix",
            enonce,
            donnees: { lignes: ["Clarté", "Rythme"], colonnes: ["Oui", "Non"], plusieurs: true },
        }, politique);
        expect(grille.ok).toBe(true);
        expect(grille.question.donnees.lignes).toHaveLength(2);
        expect(grille.question.donnees.colonnes).toHaveLength(2);
        expect(grille.question.donnees.plusieurs).toBeUndefined();

        const liste = validerSelonNature({ type: "liste_deroulante", enonce, donnees: { options: options() } }, politique);
        expect(liste.ok).toBe(true);
        expect(liste.question.donnees.options).toHaveLength(3);
        expect(liste.question.donnees.bonne).toBeUndefined();
    });

    test("bornes de l'échelle et de la grille", () => {
        expect(validerSelonNature({ type: "echelle_lineaire", enonce, donnees: { minimum: 0, maximum: 10 } }, politique).ok).toBe(true);
        expect(validerSelonNature({ type: "echelle_lineaire", enonce, donnees: { minimum: 5, maximum: 5 } }, politique).ok).toBe(false);
        expect(validerSelonNature({ type: "echelle_lineaire", enonce, donnees: { minimum: 1.5, maximum: 5 } }, politique).ok).toBe(false);
        expect(validerSelonNature({ type: "echelle_lineaire", enonce, donnees: { minimum: -1, maximum: 5 } }, politique).ok).toBe(false);
        expect(validerSelonNature({ type: "echelle_lineaire", enonce, donnees: { minimum: 0, maximum: 11 } }, politique).ok).toBe(false);
        expect(validerSelonNature({ type: "echelle_lineaire", enonce, donnees: { minimum: 1, maximum: 5, libelle_min: "x".repeat(41) } }, politique).ok).toBe(false);
        expect(validerSelonNature({ type: "grille_choix", enonce, donnees: { lignes: ["Seule"], colonnes: ["A", "B"] } }, politique).raison).toMatch(/2 à 10/);
        expect(validerSelonNature({ type: "grille_choix", enonce, donnees: { lignes: ["A", "B"], colonnes: Array.from({ length: 9 }, (_, i) => `C${i}`) } }, politique).ok).toBe(false);
    });
});

describe("Questionnaire : nature, anonymat, politique", () => {
    test("le texte rédigé est refusé en anonyme", () => {
        const anonyme = { ...politique, anonyme: true };
        expect(validerSelonNature({ type: "reponse_libre", enonce, donnees: {} }, anonyme).code).toBe("TYPE_INTERDIT_EN_ANONYME");
        expect(validerSelonNature({ type: "reponse_courte", enonce, donnees: { acceptees: ["secret"] } }, anonyme).code).toBe("TYPE_INTERDIT_EN_ANONYME");
        expect(validerSelonNature({ type: "reponse_libre", enonce, donnees: { corrige: "une piste" } }, politique).ok).toBe(true);
    });

    test("les points et la bonne réponse sont ignorés", () => {
        const resultat = validerSelonNature({
            type: "choix_unique",
            enonce,
            points: 8,
            donnees: { options: options(2), bonne: "o1" },
        }, politique);
        expect(resultat.ok).toBe(true);
        expect(resultat.question.points).toBe(0);
        expect(resultat.question.donnees).toEqual({ options: [{ id: "o1", texte: "Option 1" }, { id: "o2", texte: "Option 2" }] });
    });

    test("une autre politique que qje14 est refusée", () => {
        const brut = { type: "vrai_faux", enonce, donnees: { reponse: true } };
        expect(validerSelonNature(brut, { ...quiz, politique: "qje14f" }).ok).toBe(false);
        expect(validerSelonNature(brut, { nature: "quiz", anonyme: false }).ok).toBe(false);
    });

    test("un type noté hors liste est refusé, et l'obligatoire aussi sur un quiz", () => {
        expect(validerSelonNature({ type: "vrai_faux", enonce, donnees: { reponse: false } }, politique).code).toBe("TYPE_INTERDIT");
        expect(validerSelonNature({ type: "echelle_lineaire", enonce, donnees: { minimum: 1, maximum: 5 } }, quiz).ok).toBe(false);
        const note = { type: "vrai_faux", enonce, obligatoire: true, donnees: { reponse: true } };
        expect(validerSelonNature(note, quiz).code).toBe("OBLIGATOIRE_INTERDIT");
    });

    test("les dix types notés passent encore par validerQuestion", () => {
        expect(Object.keys(QUESTIONS_NOTEES).sort()).toEqual([...CODES_TYPES].sort());
        for (const type of CODES_TYPES) {
            const brut = { ...questionVide(type), enonce };
            if (type === "zone_image") brut.id_media = 3;
            if (type === "choix_unique") brut.donnees = { ...brut.donnees, bonne: "o1", options: brut.donnees.options.map((o, i) => ({ ...o, texte: `Choix ${i}` })) };
            if (type === "choix_multiple") brut.donnees = { ...brut.donnees, bonnes: ["o1"], options: brut.donnees.options.map((o, i) => ({ ...o, texte: `Choix ${i}` })) };
            if (type === "reponse_courte") brut.donnees = { ...brut.donnees, acceptees: ["oui"] };
            if (type === "numerique") brut.donnees = { valeur: 1, tolerance: 0, unite: "" };
            if (type === "texte_trous") brut.donnees = { texte: "Mot {{1}}", trous: [{ id: "1", acceptees: ["juste"] }] };
            if (type === "association") brut.donnees = { paires: [{ gauche: "A", droite: "1" }, { gauche: "B", droite: "2" }], distracteurs: [] };
            if (type === "ordre") brut.donnees = { elements: ["A", "B", "C"].map((texte, i) => ({ id: `e${i + 1}`, texte })) };
            if (type === "zone_image") brut.donnees = { zones: [{ x: 0, y: 0, l: 10, h: 10 }] };
            const direct = validerQuestion(brut);
            expect(direct.ok).toBe(true);
            expect(validerSelonNature(brut, quiz)).toEqual(direct);
        }
    });
});

describe("Export du Studio", () => {
    test("la version 2 seulement s'il y a une nature, des sections ou des sauts", () => {
        expect(versionDExport({ nature: "quiz", sections: [], questions: [{ sauts: {} }] })).toBe(1);
        expect(versionDExport({ nature: "quiz" })).toBe(1);
        expect(versionDExport({ nature: "questionnaire", sections: [], questions: [] })).toBe(2);
        expect(versionDExport({ nature: "quiz", sections: [{ id_section: 1 }], questions: [] })).toBe(2);
        expect(versionDExport({ nature: "quiz", sections: [], questions: [{ sauts: { o1: { vers: "envoi" } } }] })).toBe(2);
    });
});
