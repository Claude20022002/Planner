// Rôle : le fichier d'annonces de démonstration est contrôlé avant toute écriture (titre, corps, type de la pièce jointe).
import { corpsDe, erreursAnnonces, typeDePiece } from "../../demo/annoncesFichier.js";

describe("fichier d'annonces de démonstration", () => {
    test("type d'une pièce jointe d'après son extension", () => {
        expect(typeDePiece("guide.PDF")).toBe("application/pdf");
        expect(typeDePiece("affiche.png")).toBe("image/png");
        expect(typeDePiece("photo.jpeg")).toBe("image/jpeg");
        expect(typeDePiece("fiche.docx")).toBeNull();
        expect(typeDePiece(undefined)).toBeNull();
    });

    test("le corps en paragraphes est joint par une ligne vide", () => {
        expect(corpsDe(["Bonjour,", " ", "Le forum a lieu le 18. "])).toBe("Bonjour,\n\nLe forum a lieu le 18.");
        expect(corpsDe("  Texte  ")).toBe("Texte");
    });

    test("un fichier incomplet est refusé avant toute écriture", () => {
        expect(erreursAnnonces(null)).toEqual(["le fichier n'est pas un objet JSON"]);
        expect(erreursAnnonces({ groupe: "G", annonces: [{ titre: "Forum", corps: ["Texte"], date: "2026-12-03T10:16" }] })).toEqual([]);
        expect(erreursAnnonces({ groupe: "G", annonces: [{ titre: "Forum", corps: ["Texte"], date: "3 déc." }] })).toEqual(["annonce 1 : date « AAAA-MM-JJTHH:MM » attendue"]);
        const erreurs = erreursAnnonces({ annonces: [{ titre: "", corps: [] , piece_jointe: "fiche.docx" }] });
        expect(erreurs).toEqual([
            "« groupe » manque (nom du groupe existant, par exemple la promotion)",
            "annonce 1 : « titre » de 200 caractères au plus",
            "annonce 1 : « corps » manque",
            "annonce 1 : pièce jointe PDF, PNG, JPEG ou WebP seulement",
        ]);
    });
});
