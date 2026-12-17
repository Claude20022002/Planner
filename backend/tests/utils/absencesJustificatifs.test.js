import { etatAbsence, typeSeanceDe } from "../../services/absences/etatAbsence.js";
import { pdfActif } from "../../services/absences/fichier.js";
import { echeanceFichier, fichierEchu, limiteDepot, plusJours } from "../../services/absences/regles.js";
import { lireSeances } from "../../services/absences/depot.js";

/**
 * Règles pures des justificatifs d'absence (VSC-03a) : l'état d'une absence, le type de séance,
 * les délais, l'échéance du fichier, le PDF actif et la liste des absences d'un dépôt. Dates fictives.
 */

const SEANCE = "2026-03-02";
const ligne = (accepte) => ({ accepte });

describe("état d'une absence", () => {
    test("sans dépôt : à justifier pendant 15 jours, puis délai dépassé", () => {
        expect(etatAbsence({ date: SEANCE }, plusJours(SEANCE, 15))).toEqual({ etat: "a_justifier", peut_deposer: true, peut_deposer_jusqu_au: "2026-03-17" });
        expect(etatAbsence({ date: SEANCE }, plusJours(SEANCE, 16))).toMatchObject({ etat: "delai_depasse", peut_deposer: false });
    });

    test("déposé : en attente ; accepté : justifiée ; aucun redépôt dans les deux cas", () => {
        expect(etatAbsence({ date: SEANCE, ligne: ligne(null) }, SEANCE)).toMatchObject({ etat: "en_attente", peut_deposer: false });
        expect(etatAbsence({ date: SEANCE, ligne: ligne(true) }, SEANCE)).toMatchObject({ etat: "justifiee", peut_deposer: false });
    });

    test("refusé : sept jours de plus après la décision, ou le délai normal s'il court encore", () => {
        const decision = "2026-03-20";
        expect(etatAbsence({ date: SEANCE, ligne: ligne(false), decideLe: decision }, "2026-03-27")).toMatchObject({ etat: "refusee", peut_deposer: true, peut_deposer_jusqu_au: "2026-03-27" });
        expect(etatAbsence({ date: SEANCE, ligne: ligne(false), decideLe: decision }, "2026-03-28").peut_deposer).toBe(false);
        // Refus rapide : le délai normal de 15 jours court plus longtemps que les 7 jours
        expect(etatAbsence({ date: SEANCE, ligne: ligne(false), decideLe: "2026-03-03" }, "2026-03-17").peut_deposer).toBe(true);
    });
});

describe("type de séance", () => {
    test("une séance de TD prend le type de sa composante", () => {
        expect(typeSeanceDe({ enseignement: { composante: { type: "TD" } }, cours: { type_cours: "CM" } })).toBe("TD");
    });

    test("sans composante, le repli est type_cours s'il vaut CM, TD, TP ou Projet", () => {
        expect(typeSeanceDe({ enseignement: null, cours: { type_cours: "TP" } })).toBe("TP");
        expect(typeSeanceDe({ cours: { type_cours: "Projet" } })).toBe("Projet");
    });

    test("un texte libre, ou aucun type, donne null", () => {
        expect(typeSeanceDe({ cours: { type_cours: "Séminaire" } })).toBeNull();
        expect(typeSeanceDe({ enseignement: { composante: { type: "atelier" } }, cours: { type_cours: "cours magistral" } })).toBeNull();
        expect(typeSeanceDe({})).toBeNull();
    });
});

describe("conservation du fichier", () => {
    test("l'échéance est à 12 mois et se compte sur le calendrier", () => {
        expect(echeanceFichier("2026-01-31T10:00:00Z").getUTCFullYear()).toBe(2027);
        expect(fichierEchu("2026-03-01T10:00:00Z", new Date("2027-02-28T10:00:00Z"))).toBe(false);
        expect(fichierEchu("2026-03-01T10:00:00Z", new Date("2027-03-01T10:00:00Z"))).toBe(true);
    });

    test("une date illisible ou absente ne purge rien", () => {
        expect(fichierEchu(null)).toBe(false);
        expect(fichierEchu("n'importe quoi")).toBe(false);
    });

    test("le délai de dépôt est de 15 jours", () => {
        expect(limiteDepot(SEANCE)).toBe("2026-03-17");
    });
});

describe("PDF actif", () => {
    const pdf = (corps) => Buffer.from(`%PDF-1.4\n1 0 obj\n<< ${corps} >>\nendobj\n%%EOF\n`, "latin1");

    test("un PDF simple passe", () => {
        expect(pdfActif(pdf("/Type /Catalog"))).toBe(false);
    });

    test.each(["/JavaScript 5 0 R", "/JS (app.alert(1))", "/Launch << >>", "/EmbeddedFile 3 0 R", "/OpenAction 4 0 R", "/AA << >>", "/RichMedia << >>"])("%s est refusé", (corps) => {
        expect(pdfActif(pdf(corps))).toBe(true);
    });

    test("un nom écrit en hexadécimal (/Java#53cript) est refusé aussi", () => {
        expect(pdfActif(pdf("/Java#53cript 5 0 R"))).toBe(true);
        expect(pdfActif(pdf("/#4aS (x)"))).toBe(true);
    });

    test("un mot voisin n'est pas un marqueur (/JavaScripts n'existe pas mais /Author oui)", () => {
        expect(pdfActif(pdf("/Author (Jean)"))).toBe(false);
    });
});

describe("liste des absences d'un dépôt", () => {
    test("des numéros séparés par des virgules, sans doublon", () => {
        expect(lireSeances("12, 13,14,13")).toEqual([12, 13, 14]);
    });

    test.each(["", undefined, "a,b", "0", "-3", "1.5", ",,"])("« %s » est refusé", (valeur) => {
        expect(() => lireSeances(valeur)).toThrow(expect.objectContaining({ status: 400, code: "SEANCES_INVALIDES" }));
    });

    test("trente absences au plus", () => {
        expect(lireSeances(Array.from({ length: 30 }, (_, i) => i + 1).join(","))).toHaveLength(30);
        expect(() => lireSeances(Array.from({ length: 31 }, (_, i) => i + 1).join(","))).toThrow(expect.objectContaining({ code: "SEANCES_TROP_NOMBREUSES" }));
    });
});
