import { analyserChemin, estIgnoree, MIME_PAR_EXTENSION } from "../../services/bibliotheque/import/chemin.js";
import { TYPES_DOCUMENT } from "../../models/bibliotheque.js";
import { TYPES_FICHIER_DOCUMENT } from "../../services/bibliotheque/fichiers.js";

/**
 * BIB-11 (plan § 6.2 et § 10) : la règle de rangement, cas par cas. Module pur : ni base ni disque.
 */

const typesAcceptes = TYPES_DOCUMENT;
const analyser = (chemin, typeParDefaut) => analyserChemin(chemin, { typeParDefaut, typesAcceptes });

describe("règle de rangement", () => {
    test("trois niveaux : le type vient du paramètre", () => {
        expect(analyser("iia/INF101/examen-2025.pdf", "td")).toEqual({
            rangement: {
                codeFiliere: "iia",
                codeCours: "INF101",
                type: "td",
                nomFichier: "examen-2025.pdf",
                titre: "examen-2025",
                typeMime: "application/pdf",
            },
        });
    });

    test("quatre niveaux : le dossier de type l'emporte", () => {
        expect(analyser("IIA/INF101/EXAMEN/sujet.docx", "cours").rangement).toMatchObject({ type: "examen", titre: "sujet" });
    });

    test("le titre garde les points du nom et perd la seule extension", () => {
        expect(analyser("iia/INF101/cours.v2.pdf", "cours").rangement.titre).toBe("cours.v2");
    });

    test("un type absent des deux côtés est refusé avec son motif", () => {
        expect(analyser("iia/INF101/sujet.pdf").refus).toMatch(/Type du document absent/);
    });

    test("un type inconnu est refusé, du dossier comme du paramètre", () => {
        expect(analyser("iia/INF101/roman/livre.pdf").refus).toBe("Type inconnu : roman");
        expect(analyser("iia/INF101/livre.pdf", "roman").refus).toBe("Type inconnu : roman");
    });

    test("la profondeur est contrôlée", () => {
        expect(analyser("iia/sujet.pdf").refus).toMatch(/Rangement attendu/);
        expect(analyser("iia/INF101/a/examen/sujet.pdf").refus).toMatch(/trop profond/);
    });

    test("seules les extensions de la Bibliothèque passent", () => {
        expect(analyser("iia/INF101/notes.txt").refus).toBe("Type de fichier non accepté : .txt");
        expect(analyser("iia/INF101/sans-extension").refus).toBe("Type de fichier non accepté : sans extension");
        for (const extension of ["pdf", "doc", "docx", "ppt", "pptx"]) {
            expect(analyser(`iia/INF101/sujet.${extension}`, "cours").rangement).toBeDefined();
        }
    });

    test("une remontée de chemin reste du texte : elle est refusée, jamais suivie", () => {
        expect(analyser("../../etc/passwd.pdf", "cours").refus).toMatch(/Chemin invalide/);
        expect(analyser("iia/../iia/INF101/sujet.pdf", "cours").refus).toMatch(/Chemin invalide/);
    });

    test("les fichiers système, les dossiers et les noms cachés sont ignorés sans refus", () => {
        for (const chemin of ["__MACOSX/iia/INF101/._sujet.pdf", "iia/INF101/", "iia/INF101/.DS_Store", "iia/INF101/Thumbs.db", "iia/INF101/.cache/x.pdf"]) {
            expect(estIgnoree(chemin)).toBe(true);
            expect(analyser(chemin, "cours").ignore).toBe(true);
        }
        expect(estIgnoree("iia/INF101/sujet.pdf")).toBe(false);
    });
});

describe("types MIME", () => {
    test("chaque extension annonce un type accepté par le service de dépôt", () => {
        for (const mime of Object.values(MIME_PAR_EXTENSION)) expect(TYPES_FICHIER_DOCUMENT).toContain(mime);
    });
});
