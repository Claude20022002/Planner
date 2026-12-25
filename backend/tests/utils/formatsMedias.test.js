// Piste audio au format MP4 et plafond des dépôts audio du Studio.
import { enregistrerMedia } from "../../services/studio/medias.js";
import { SIGNATURES_MEDIAS } from "../../utils/formatsMedias.js";

const boite = (type, contenu) => {
    const entete = Buffer.alloc(8);
    entete.writeUInt32BE(contenu.length + entete.length);
    entete.write(type, 4, "ascii");
    return Buffer.concat([entete, contenu]);
};

const m4a = Buffer.concat([
    boite("ftyp", Buffer.from("M4A \0\0\0\0M4A ", "ascii")),
    boite("moov", boite("trak", boite("mdia", boite("hdlr", Buffer.concat([Buffer.alloc(8), Buffer.from("soun", "ascii")]))))),
]);

test("le conteneur M4A est un fichier audio MP4", () => {
    expect(SIGNATURES_MEDIAS["audio/mp4"](m4a)).toBe(true);
    expect(SIGNATURES_MEDIAS["video/mp4"](m4a)).toBe(false);
});

test("un audio de 10 Mio plus un octet est refusé avant le stockage", async () => {
    const tailleReste = 10 * 1024 * 1024 + 1 - m4a.length;
    const contenu = Buffer.concat([m4a, boite("mdat", Buffer.alloc(tailleReste - 8))]);
    await expect(enregistrerMedia({ role: "enseignant" }, { contenu, type: "audio/mp4" })).rejects.toMatchObject({ status: 413 });
});
