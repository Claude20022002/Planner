import { dateEffacement, dateMaximale, dateProposee, estJour, finModifiable, finProposee, refusDateDeFin } from "../../../shared/quiz/studio/datesQuestionnaire.js";
import { avecOrdre, lireReponses, LONGUEUR_COURTE, verifierReponse, vueQuestionnaire } from "../../../shared/quiz/studio/reponsesQuestionnaire.js";

/** QJE-14c : réponses et dates d'un questionnaire non noté. Fonctions pures, sans base. */

const OPTIONS = [{ id: "o1", texte: "Oui" }, { id: "o2", texte: "Non" }, { id: "o3", texte: "Peut-être" }];
const Q = {
    choix_unique: { type: "choix_unique", donnees: { options: OPTIONS } },
    liste_deroulante: { type: "liste_deroulante", donnees: { options: OPTIONS } },
    choix_multiple: { type: "choix_multiple", donnees: { options: OPTIONS } },
    echelle_lineaire: { type: "echelle_lineaire", donnees: { minimum: 1, maximum: 5 } },
    grille_choix: { type: "grille_choix", donnees: { lignes: [{ id: "l1", texte: "Salle" }, { id: "l2", texte: "Matériel" }], colonnes: [{ id: "c1", texte: "Bien" }, { id: "c2", texte: "Mal" }] } },
    numerique: { type: "numerique", donnees: { unite: "h" } },
    reponse_courte: { type: "reponse_courte", donnees: {} },
    reponse_libre: { type: "reponse_libre", donnees: { longueur_max: 20 } },
};

const codeDe = (appel) => {
    try {
        appel();
        return null;
    } catch (erreur) {
        return erreur.code;
    }
};

describe("Une réponse par type", () => {
    test.each([
        ["choix_unique", "o2", "o2"],
        ["liste_deroulante", "o3", "o3"],
        ["choix_multiple", ["o3", "o1"], ["o1", "o3"]],
        ["echelle_lineaire", 5, 5],
        ["grille_choix", { l1: "c2", l2: "c1" }, { l1: "c2", l2: "c1" }],
        ["numerique", 3.5, 3.5],
        ["numerique", " 3,5 ", 3.5],
        ["numerique", 0, 0],
        ["numerique", "-2.", -2],
        ["numerique", ",5", 0.5],
        ["reponse_courte", "Atelier B", "Atelier B"],
        ["reponse_libre", "Très clair", "Très clair"],
    ])("%s : %j est accepté", (type, valeur, attendu) => {
        expect(verifierReponse(Q[type], valeur)).toEqual(attendu);
    });

    test.each([
        ["choix_unique", "o9"],
        ["choix_unique", 1],
        ["liste_deroulante", ["o1"]],
        ["choix_multiple", ["o1", "o9"]],
        ["choix_multiple", ["o1", "o1"]],
        ["choix_multiple", "o1"],
        ["echelle_lineaire", 0],
        ["echelle_lineaire", 6],
        ["echelle_lineaire", 2.5],
        ["echelle_lineaire", "3"],
        ["grille_choix", { l9: "c1" }],
        ["grille_choix", { l1: "c9" }],
        ["grille_choix", ["c1"]],
        ["numerique", "beaucoup"],
        ["numerique", true],
        ["numerique", 1e13],
        ["numerique", "0x10"],
        ["numerique", "1e3"],
        ["numerique", "."],
        ["numerique", "1 000"],
        ["reponse_courte", "x".repeat(LONGUEUR_COURTE + 1)],
        ["reponse_courte", 12],
        ["reponse_libre", "x".repeat(21)],
    ])("%s : %j est refusé", (type, valeur) => {
        expect(codeDe(() => verifierReponse(Q[type], valeur))).toBe("REPONSE_INVALIDE");
    });

    test.each([
        ["choix_unique", null], ["choix_multiple", []], ["grille_choix", {}], ["grille_choix", { l1: null }],
        ["numerique", ""], ["numerique", "   "], ["reponse_courte", "   "], ["reponse_libre", " \n "],
    ])("%s : %j vaut une question laissée vide", (type, valeur) => {
        expect(verifierReponse(Q[type], valeur)).toBeNull();
    });

    test("un type inconnu, même homonyme d'une propriété d'objet, est refusé", () => {
        for (const type of ["vrai_faux", "constructor", "toString"]) expect(codeDe(() => verifierReponse({ type, donnees: {} }, "x"))).toBe("REPONSE_INVALIDE");
    });
});

describe("Envoi complet", () => {
    const sections = [
        { id_section: 1, ordre: 0, suite: "suivante", id_section_suite: null },
        { id_section: 2, ordre: 1, suite: "suivante", id_section_suite: null },
        { id_section: 3, ordre: 2, suite: "envoi", id_section_suite: null },
    ];
    const questions = [
        { ...Q.choix_unique, id_question: 10, id_section: 1, obligatoire: true, sauts: { o2: { vers: "section", id_section: 3 } } },
        { ...Q.echelle_lineaire, id_question: 11, id_section: 2, obligatoire: true, sauts: {} },
        { ...Q.grille_choix, id_question: 12, id_section: 3, obligatoire: true, sauts: {} },
        { ...Q.numerique, id_question: 13, id_section: 3, obligatoire: false, sauts: {} },
    ];
    const lire = (reponses) => lireReponses({ sections, questions, reponses });

    test("les réponses hors du chemin sont écartées et n'y manquent pas", () => {
        const complet = { l1: "c1", l2: "c2" };
        expect(lire({ 10: "o2", 11: 4, 12: complet })).toEqual({ reponses: { 10: "o2", 12: complet }, manquants: [] });
        expect(lire({ 10: "o1", 11: 4, 12: complet })).toEqual({ reponses: { 10: "o1", 11: 4, 12: complet }, manquants: [] });
    });

    test("les obligatoires du chemin sont nommées ; une grille à demi remplie en est une", () => {
        expect(lire({ 10: "o1", 12: { l1: "c1" } }).manquants).toEqual([11, 12]);
        expect(lire({}).manquants).toContain(10);
    });

    test("question inconnue, réponse invalide même hors du chemin, corps illisible : refusés", () => {
        const complet = { 10: "o2", 12: { l1: "c1", l2: "c1" } };
        for (const cle of ["99", "010", "1e1", "reponses"]) expect(codeDe(() => lire({ ...complet, [cle]: "o1" }))).toBe("REPONSE_INVALIDE");
        expect(codeDe(() => lire(JSON.parse('{"10":"o1","__proto__":{"11":4}}')))).toBe("REPONSE_INVALIDE");
        expect(codeDe(() => lire({ 10: "o2", 11: 42 }))).toBe("REPONSE_INVALIDE");
        for (const brut of [null, undefined, [], "o1"]) expect(codeDe(() => lire(brut))).toBe("REPONSE_INVALIDE");
    });

    test("le rang dans la copie figée fait l'ordre ; la vue de l'étudiant n'a ni points ni explication", () => {
        expect(avecOrdre(questions).map((q) => q.ordre)).toEqual([0, 1, 2, 3]);
        const vue = vueQuestionnaire({ ...questions[0], enonce: "E", points: 3, explication: "secret" }, 0);
        expect(vue).toMatchObject({ id_question: 10, ordre: 0, obligatoire: true, id_section: 1 });
        expect(vue).not.toHaveProperty("points");
        expect(vue).not.toHaveProperty("explication");
    });
});

describe("Dates", () => {
    test("jours valides", () => {
        expect(estJour("2027-02-28")).toBe(true);
        for (const faux of ["2027-02-29", "2027-2-1", "", null, "2027-01-15T00:00:00Z"]) expect(estJour(faux)).toBe(false);
    });

    test("deux semaines proposées, six mois au plus, dernier jour du mois compris", () => {
        expect(dateProposee("2026-12-26")).toBe("2027-01-09");
        expect(dateMaximale("2026-08-31")).toBe("2027-02-28");
        expect(refusDateDeFin("2027-02-28", { jour: "2026-08-31" })).toBeNull();
        expect(refusDateDeFin("2027-03-01", { jour: "2026-08-31" })).toMatch(/6 mois/);
        expect(refusDateDeFin("2026-08-31", { jour: "2026-08-31" })).toBeNull();
        expect(refusDateDeFin("2026-08-30", { jour: "2026-08-31" })).toMatch(/passée/);
        expect(refusDateDeFin(undefined, { jour: "2026-08-31" })).toMatch(/Choisissez/);
        // Repousser : la limite part de l'ouverture, pas d'aujourd'hui
        expect(refusDateDeFin("2027-05-01", { jour: "2027-02-01", jourOuverture: "2026-08-31" })).toMatch(/6 mois/);
    });

    test("nouvelle date de fin : jamais au-delà de la limite, ni une fois la limite passée", () => {
        const nominatif = { ouverte: false, anonyme: false, close_le: "2027-01-10", close_le_max: "2027-06-26" };
        expect(finModifiable(nominatif, "2027-06-26")).toBe(true);
        expect(finModifiable(nominatif, "2027-06-27")).toBe(false);
        expect(finModifiable({ ...nominatif, anonyme: true }, "2027-02-01")).toBe(false);
        expect(finModifiable({ ...nominatif, anonyme: true, ouverte: true }, "2027-01-05")).toBe(true);
        expect(finProposee(nominatif, "2027-01-05")).toBe("2027-01-10");
        expect(finProposee(nominatif, "2027-02-01")).toBe("2027-02-15");
        // Deux semaines iraient au 4 juillet : la limite l'emporte, et le serveur l'accepte
        expect(finProposee(nominatif, "2027-06-20")).toBe("2027-06-26");
        expect(refusDateDeFin(finProposee(nominatif, "2027-06-20"), { jour: "2027-06-20", jourOuverture: "2026-12-26" })).toBeNull();
    });

    test("tout part le lendemain des 12 mois", () => {
        expect(dateEffacement("2027-01-15")).toBe("2028-01-16");
        expect(dateEffacement("2028-02-29")).toBe("2029-03-01");
    });
});
