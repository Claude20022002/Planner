// Rôle : la démo complète choisit ses présences et ses absences, ses rendus et ses votes sans base, et refuse un fichier incomplet ; le plan de cours est un PDF lisible.
import { cleSeance, erreursDemo, pdfTexte, presencesAFaire, refusDeLancer, renduDe, semestreDe, votants } from "../../demo/demoCompleteFichier.js";

const seance = (id, date, debut, fin, extra = {}) => ({ id_affectation: id, date, debut, fin, distanciel: false, ...extra });

const semaine = [
    seance(1, "2026-11-02", "09:00", "10:45"),
    seance(2, "2026-11-02", "11:00", "12:30"),
    seance(3, "2026-11-04", "09:00", "12:30", { distanciel: true }),
    seance(4, "2026-11-09", "09:00", "10:45"),
    seance(5, "2026-11-16", "09:00", "10:45"),
    seance(6, "2026-11-23", "09:00", "10:45"),
    seance(7, "2026-12-10", "09:00", "10:45"),
    seance(8, "2026-12-10", "13:30", "15:15"),
];

describe("démo complète : garde-fou", () => {
    test("refuse la production et toute base qui n'est pas une base de démo", () => {
        expect(refusDeLancer({ NODE_ENV: "production", DB_NAME: "planner_mobabc" })).toMatch(/production/);
        expect(refusDeLancer({ NODE_ENV: "development", DB_NAME: "planner" })).toMatch(/pas une base de démo/);
        expect(refusDeLancer({ DB_NAME: "planner_mobabc" })).toBeNull();
    });
});

describe("démo complète : fichier privé", () => {
    test("un fichier complet passe ; un fichier vide est refusé avec ses raisons", () => {
        expect(erreursDemo({ groupe: "G", etudiant: "e@exemple.org", absences: [{ date: "2026-11-02", debut: "09:00" }], supports: [{ cours: "C", section: "S", liens: [{ titre: "Doc", url: "https://exemple.org" }] }] })).toEqual([]);
        expect(erreursDemo(null)).toEqual(["le fichier n'est pas un objet JSON"]);
        expect(erreursDemo({})).toEqual(["« groupe » manque", "« etudiant » manque (identifiant du compte de démo)"]);
    });

    test("dates dans l'ordre, états, notes, natures et liens https", () => {
        const erreurs = erreursDemo({
            groupe: "G", etudiant: "e",
            semestres: [{ code: "S1", du: "2027-01-30", au: "2026-10-05" }],
            calendrier: [{ titre: "X", du: "2026-10-05", au: "2026-10-10", type: "fete" }],
            examens: [{ titre: "E", cours: "C", date: "2026-12-14", debut: "13:30", fin: "15:15", nature: "oral" }],
            devoirs: [{ cours: "C", titre: "D", limite: "2026-12-18T23:59:00", etat: "note", note: 25 }, { cours: "C", titre: "D", limite: "x", etat: "perdu" }],
            questions: [{ cours: "C", titre: "T", texte: "?", reponses: [{ texte: "a" }, { texte: "b" }] }],
            sondage: { cours: "C", question: "Q", choix: [{ libelle: "seul" }] },
            supports: [{ cours: "C", section: "S", liens: [{ titre: "Ancien", url: "http://exemple.org" }] }],
        });
        expect(erreurs).toEqual([
            "semestre 1 : « code », « du » et « au » dans l'ordre",
            "période 1 : type parmi vacances, examen, ferie, reunion, formation, ramadan, stage, autre",
            "examen 1 : nature « examen » ou « controle »",
            "devoir 1 : une note de 0 à 20",
            "devoir 2 : état parmi note, rendu, a_rendre",
            "question 1 : une seule réponse par question",
            "sondage : cours, question et au moins deux choix",
            "supports 1 : lien en https seulement (Ancien)",
        ]);
    });
});

describe("démo complète : présences et absences", () => {
    const absences = [{ date: "2026-11-02", debut: "11:00" }, { date: "2026-11-23", debut: "09:00" }];

    test("chaque séance terminée a une présence, sauf les absences choisies ; rien d'avenir", () => {
        const { presences, absentes, introuvables } = presencesAFaire(semaine, absences, "2026-12-10 12:00");
        expect(absentes).toEqual([2, 6]);
        expect(presences.map((p) => p.id_affectation)).toEqual([1, 3, 4, 5, 7]);
        expect(introuvables).toEqual([]);
    });

    test("une séance en distanciel compte présente, saisie à la main", () => {
        const { presences } = presencesAFaire(semaine, [], "2026-12-10 12:00");
        expect(presences.find((p) => p.id_affectation === 3)).toMatchObject({ source: "manuel" });
        expect(presences.find((p) => p.id_affectation === 1)).toMatchObject({ source: "qr", marque_le: "2026-11-02 09:03:00" });
    });

    test("une semaine sans absence reste possible, et une absence introuvable est signalée", () => {
        const { absentes, introuvables } = presencesAFaire(semaine, [...absences, { date: "2026-11-05", debut: "09:00" }], "2026-12-10 12:00");
        const semaines = absentes.map((id) => semaine.find((s) => s.id_affectation === id).date.slice(0, 10));
        expect(semaines).not.toContain("2026-11-16");
        expect(introuvables).toEqual(["2026-11-05 09:00"]);
    });

    test("relancé, le même calcul rend la même chose (aucun doublon côté script)", () => {
        expect(presencesAFaire(semaine, absences, "2026-12-10 12:00")).toEqual(presencesAFaire([...semaine].reverse(), absences, "2026-12-10 12:00"));
        expect(cleSeance("2026-11-02", "09:00:00")).toBe("2026-11-02 09:00");
    });
});

describe("démo complète : devoirs, semestres, sondage", () => {
    test("rendu noté, rendu en attente, à rendre", () => {
        expect(renduDe({ etat: "note", limite: "2026-11-27T23:59:00", rendu_le: "2026-11-26T21:14:00", note: 15.5, commentaire: "Bien" })).toMatchObject({ note: 15.5, commentaire: "Bien", en_retard: false, mode_rendu: "fichier" });
        expect(renduDe({ etat: "rendu", limite: "2026-12-08T23:59:00", rendu_le: "2026-12-09T08:00:00" })).toMatchObject({ note: null, en_retard: true });
        expect(renduDe({ etat: "a_rendre", limite: "2026-12-18T23:59:00" })).toBeNull();
    });

    test("semestre d'une date, et votants du sondage", () => {
        const semestres = [{ code: "S1", du: "2026-10-05", au: "2027-01-30" }, { code: "S2", du: "2027-02-01", au: "2027-07-31" }];
        expect(semestreDe("2026-12-14", semestres)).toBe("S1");
        expect(semestreDe("2027-08-02", semestres)).toBeNull();
        expect(votants([{ reponses: 2 }, { reponses: 1 }], [10, 11, 12, 13])).toEqual([10, 11, 12]);
    });
});

describe("démo complète : plan de cours en PDF", () => {
    test("un PDF d'une page, avec ses accents en WinAnsi et sa table des objets", () => {
        const pdf = pdfTexte("Plan du cours : Théorie (langages)", ["Évaluation : 40 %", "Œuvre — l’exemple"]);
        const texte = pdf.toString("latin1");
        expect(texte.startsWith("%PDF-1.4")).toBe(true);
        expect(texte.trimEnd().endsWith("%%EOF")).toBe(true);
        expect(texte).toContain("(Plan du cours : Th\xe9orie \\(langages\\)) Tj");
        expect(texte).toContain("(\x8cuvre \x97 l\x92exemple) Tj");
        const debutTable = Number(texte.match(/startxref\n(\d+)/)[1]);
        expect(texte.slice(debutTable, debutTable + 4)).toBe("xref");
    });
});
