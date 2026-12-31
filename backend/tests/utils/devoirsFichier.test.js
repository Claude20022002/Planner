import { creerCatalogueOle } from "../helpers/fichiers.js";
import { creerDocx, creerPptx } from "../helpers/supports.js";
import { TAILLE_MAX_DEVOIR, TYPES_COPIE_DEVOIR, TYPES_FICHIER_DEVOIR, empreinte, verifierCopieDevoir, verifierFichierDevoir } from "../../services/devoirs/fichiers.js";

// Fichiers d'un devoir (COU-02) : jeu de la Bibliothèque, images de utils/fichiers.js, 20 Mo, signature
const PDF = Buffer.from("%PDF-1.7\n%contenu de test\n");
const ZIP = Buffer.from([0x50, 0x4b, 0x03, 0x04, 0x14, 0x00, 0x06, 0x00]);
const OLE = creerCatalogueOle("doc");
const DOCX_VALIDE = await creerDocx(["Document témoin"]);
const PPTX_VALIDE = await creerPptx([["Présentation témoin"]]);
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);
const JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00]);
const WEBP = Buffer.concat([Buffer.from("RIFF"), Buffer.from([0, 0, 0, 0]), Buffer.from("WEBP")]);
const EXE = Buffer.from("MZ\x90\x00\x03\x00\x00\x00");
const DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
const PPTX = "application/vnd.openxmlformats-officedocument.presentationml.presentation";

const statut = (fn) => {
    try {
        fn();
    } catch (e) {
        return { status: e.status, message: e.message };
    }
    throw new Error("aucune erreur levée");
};

describe("formats d'un devoir fichier", () => {
    test("le jeu de la Bibliothèque, plus les images", () => {
        expect([...TYPES_FICHIER_DEVOIR].sort()).toEqual(
            ["application/msword", "application/pdf", "application/vnd.ms-powerpoint", "image/jpeg", "image/png", "image/webp", DOCX, PPTX].sort()
        );
    });

    test.each([
        ["PDF", "application/pdf", PDF],
        ["Word récent", DOCX, DOCX_VALIDE],
        ["PowerPoint récent", PPTX, PPTX_VALIDE],
        ["Word 97-2003", "application/msword", OLE],
        ["PowerPoint 97-2003", "application/vnd.ms-powerpoint", creerCatalogueOle("ppt")],
        ["PNG", "image/png", PNG],
        ["JPEG", "image/jpeg", JPEG],
        ["WebP", "image/webp", WEBP],
    ])("%s accepté", (_, type, contenu) => {
        expect(verifierFichierDevoir({ contenu, type, nom: "copie.bin" })).toMatchObject({
            type_mime: type,
            taille: contenu.length,
            empreinte: empreinte(contenu),
        });
    });

    test("une copie : les mêmes types sans les anciens .doc et .ppt", () => {
        expect([...TYPES_COPIE_DEVOIR].sort()).toEqual(["application/pdf", "image/jpeg", "image/png", "image/webp", DOCX, PPTX].sort());
        expect(statut(() => verifierCopieDevoir({ contenu: OLE, type: "application/msword", nom: "a.doc" })).status).toBe(400);
        expect(statut(() => verifierCopieDevoir({ contenu: creerCatalogueOle("ppt"), type: "application/vnd.ms-powerpoint", nom: "a.ppt" })).status).toBe(400);
        // Renommé en .docx, l'ancien fichier garde sa signature : refusé aussi
        expect(statut(() => verifierCopieDevoir({ contenu: OLE, type: DOCX, nom: "a.docx" })).status).toBe(400);
        expect(verifierCopieDevoir({ contenu: DOCX_VALIDE, type: DOCX, nom: "a.docx" }).type_mime).toBe(DOCX);
    });

    test("un type hors jeu est refusé", () => {
        expect(statut(() => verifierFichierDevoir({ contenu: ZIP, type: "application/zip", nom: "a.zip" })).status).toBe(400);
        expect(statut(() => verifierFichierDevoir({ contenu: EXE, type: "application/x-msdownload", nom: "a.exe" })).status).toBe(400);
    });

    test("une signature qui ne correspond pas au type annoncé est refusée", () => {
        expect(statut(() => verifierFichierDevoir({ contenu: EXE, type: "application/pdf", nom: "piege.pdf" })).status).toBe(400);
        expect(statut(() => verifierFichierDevoir({ contenu: PDF, type: "image/png", nom: "piege.png" })).status).toBe(400);
    });

    test("un fichier vide est refusé", () => {
        expect(statut(() => verifierFichierDevoir({ contenu: Buffer.alloc(0), type: "application/pdf", nom: "a.pdf" })).status).toBe(400);
    });

    test("20 Mo passent, un octet de plus est refusé", () => {
        const juste = Buffer.concat([PDF, Buffer.alloc(TAILLE_MAX_DEVOIR - PDF.length)]);
        expect(verifierFichierDevoir({ contenu: juste, type: "application/pdf", nom: "a.pdf" }).taille).toBe(20 * 1024 * 1024);
        const trop = Buffer.concat([PDF, Buffer.alloc(TAILLE_MAX_DEVOIR - PDF.length + 1)]);
        expect(statut(() => verifierFichierDevoir({ contenu: trop, type: "application/pdf", nom: "a.pdf" })).status).toBe(413);
    });

    test("le nom perd son chemin", () => {
        expect(verifierFichierDevoir({ contenu: PDF, type: "application/pdf", nom: "C:\\perso\\dossier-2099.pdf" }).nom).toBe("dossier-2099.pdf");
    });
});
