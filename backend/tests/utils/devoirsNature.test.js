// Rôle : nature du travail d'un devoir (COU-19), sans base : la table des formats, le contrôle d'une copie et la lecture stricte de ce qui est reçu.
import { NATURES, TYPES_PAR_NATURE, typesDeNature } from "../../../shared/devoirs/natures.js";
import { refusCopie, verifierCopieDevoir } from "../../services/devoirs/fichiers.js";
import { lireCorpsNature, lireNature } from "../../services/devoirs/nature.js";
import { creerCatalogueOle, imagePng } from "../helpers/fichiers.js";
import { creerDocx, creerPptx } from "../helpers/supports.js";

const PDF = Buffer.from("%PDF-1.7\n%dossier-2099\n");
const FICHIERS = {
    pdf: ["application/pdf", PDF],
    docx: ["application/vnd.openxmlformats-officedocument.wordprocessingml.document", await creerDocx(["Dossier 2099"])],
    pptx: ["application/vnd.openxmlformats-officedocument.presentationml.presentation", await creerPptx([["Dossier 2099"]])],
    png: ["image/png", imagePng],
    jpeg: ["image/jpeg", Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00])],
    webp: ["image/webp", Buffer.concat([Buffer.from("RIFF"), Buffer.from([0, 0, 0, 0]), Buffer.from("WEBP")])],
    doc: ["application/msword", creerCatalogueOle("doc")],
    ppt: ["application/vnd.ms-powerpoint", creerCatalogueOle("ppt")],
};
// Écrit ici en clair, et non déduit de la table : c'est le tableau du plan validé
const ACCEPTES = {
    rapport: ["pdf", "docx"],
    presentation: ["pdf", "pptx"],
    manuscrit: ["pdf", "png", "jpeg", "webp"],
    autre: ["pdf", "docx", "pptx", "png", "jpeg", "webp"],
};
const erreurDe = (fn) => {
    try {
        fn();
    } catch (e) {
        return { status: e.status, message: e.message, code: e.code };
    }
    return null;
};
const copie = (famille) => ({ contenu: FICHIERS[famille][1], type: FICHIERS[famille][0], nom: `copie.${famille}` });

test("quatre natures, et aucune n'ajoute un format à « autre »", () => {
    expect([...NATURES].sort()).toEqual(Object.keys(ACCEPTES).sort());
    for (const nature of NATURES) expect(TYPES_PAR_NATURE.autre).toEqual(expect.arrayContaining([...TYPES_PAR_NATURE[nature]]));
});

describe.each(Object.keys(ACCEPTES))("nature « %s »", (nature) => {
    test.each(Object.keys(FICHIERS))("%s", (famille) => {
        const erreur = erreurDe(() => verifierCopieDevoir(copie(famille), nature));
        if (ACCEPTES[nature].includes(famille)) expect(erreur).toBeNull();
        else expect(erreur).toMatchObject({ status: 400, message: refusCopie(nature) });
    });
});

test("sans nature, ou avec une nature inconnue de cette version : les formats d'« autre »", () => {
    for (const nature of [null, undefined, "maquette", "constructor", "__proto__"]) expect(typesDeNature(nature)).toEqual(TYPES_PAR_NATURE.autre);
});

test("une photo annoncée comme un PDF reste refusée : le contenu est lu", () => {
    for (const nature of ["rapport", "presentation"]) expect(erreurDe(() => verifierCopieDevoir({ contenu: imagePng, type: "application/pdf", nom: "rapport.pdf" }, nature)).status).toBe(400);
});

test("à la création : une nature de la liste, rien, ou un refus", () => {
    for (const vide of [undefined, null, "autre"]) expect(lireNature(vide)).toBeNull();
    for (const nature of ["rapport", "presentation", "manuscrit"]) expect(lireNature(nature)).toBe(nature);
    for (const faute of ["", "Rapport", "constructor", "pdf", 1, true, ["rapport"], { nature: "rapport" }]) expect(erreurDe(() => lireNature(faute)).status).toBe(400);
});

test("après la publication : un seul champ, et seulement « autre »", () => {
    expect(lireCorpsNature({ nature: "autre" })).toBeNull();
    for (const nature of ["rapport", "presentation", "manuscrit"]) expect(erreurDe(() => lireCorpsNature({ nature }))).toMatchObject({ status: 400, code: "NATURE_FIGEE" });
    for (const faute of [undefined, null, "autre", [], {}, { nature: null }, { nature: "pdf" }, { nature: ["autre"] }, { nature: "autre", titre: "x" }, JSON.parse('{"nature":"autre","__proto__":{"x":1}}')]) {
        expect(erreurDe(() => lireCorpsNature(faute))).toMatchObject({ status: 400 });
    }
});
