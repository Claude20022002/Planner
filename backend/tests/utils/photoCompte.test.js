// La photo d'un compte : image courte et conforme à son type, ou refus.
import { TAILLE_MAX_PHOTO, photoVerifiee } from "../../utils/photoCompte.js";

const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const JPEG = [0xff, 0xd8, 0xff, 0xe0];
const image = (type, octets, taille = octets.length) => `data:${type};base64,${Buffer.concat([Buffer.from(octets), Buffer.alloc(taille - octets.length)]).toString("base64")}`;
const refus = (valeur) => {
    try {
        photoVerifiee(valeur);
    } catch (erreur) {
        return [erreur.status, erreur.code];
    }
    return null;
};

test("une image conforme est gardée telle quelle, une valeur vide retire la photo", () => {
    for (const photo of [image("image/png", PNG), image("image/jpeg", JPEG), image("image/png", PNG, TAILLE_MAX_PHOTO)]) expect(photoVerifiee(photo)).toBe(photo);
    expect(photoVerifiee(null)).toBeNull();
    expect(photoVerifiee("")).toBeNull();
});

test.each([
    ["adresse extérieure", "https://exemple.test/photo.png"],
    ["script", "javascript:alert(1)"],
    ["SVG", `data:image/svg+xml;base64,${Buffer.from("<svg/>").toString("base64")}`],
    ["PNG annoncé, autre contenu", image("image/png", JPEG)],
    ["texte après l'image", `${image("image/png", PNG)}" onerror="x`],
    ["retour à la ligne", `${image("image/png", PNG)}\n`],
    ["trop lourde d'un octet", image("image/png", PNG, TAILLE_MAX_PHOTO + 1)],
    ["un mégaoctet", image("image/png", PNG, 1024 * 1024)],
    ["liste", [image("image/png", PNG)]],
    ["objet", { url: "x" }],
])("%s : refus", (_cas, valeur) => {
    expect(refus(valeur)).toEqual([400, "PHOTO_REFUSEE"]);
});
