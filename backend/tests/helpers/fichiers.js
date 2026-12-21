// Fichiers synthétiques partagés par les régressions des dépôts.
export const executableInerte = Buffer.from([0x4d, 0x5a, 0, 0]);
export const imagePng = Buffer.from("89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d4944415478da63f8ffff3f0005fe02fea7d6a4a80000000049454e44ae426082", "hex");

/** Produit un catalogue OLE minimal avec les flux caractéristiques de la famille choisie. */
export const creerCatalogueOle = (famille) => {
    const fichier = Buffer.alloc(5 * 512);
    Buffer.from("d0cf11e0a1b11ae1", "hex").copy(fichier);
    fichier.writeUInt16LE(3, 26);
    fichier.writeUInt16LE(0xfffe, 28);
    fichier.writeUInt16LE(9, 30);
    fichier.writeUInt32LE(1, 44);
    fichier.writeUInt32LE(1, 48);
    fichier.fill(0xff, 76, 512);
    fichier.writeUInt32LE(0, 76);
    fichier.writeUInt32LE(0xfffffffd, 512);
    fichier.writeUInt32LE(0xfffffffe, 516);
    const noms = famille === "doc" ? ["WordDocument", "1Table"] : ["PowerPoint Document", "Current User"];
    ["Root Entry", ...noms].forEach((nom, index) => {
        const debut = 1024 + index * 128;
        fichier.write(nom, debut, "utf16le");
        fichier.writeUInt16LE((nom.length + 1) * 2, debut + 64);
        fichier[debut + 66] = index === 0 ? 5 : 2;
        if (index > 0) {
            fichier.writeUInt32LE(index + 1, debut + 116);
            fichier.writeUInt32LE(512, debut + 120);
        }
    });
    return fichier;
};

/** Vérifie les refus communs à un point de dépôt et sa limite d'octets. */
export const verifierRefusDepot = async (envoyer, { typeAccepte = "application/pdf", tailleMax }) => {
    const DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    expect((await envoyer(executableInerte, "application/pdf", "fichier.pdf")).status).toBe(400);
    expect((await envoyer(imagePng, DOCX, "fichier.docx")).status).toBe(400);
    expect((await envoyer(Buffer.alloc(tailleMax + 1), typeAccepte, "trop-grand")).status).toBe(413);
};
