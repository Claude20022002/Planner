import JSZip from "jszip";

/**
 * Archive dont l'en-tête ment (BIB-11, plan § 6.4 et § 10) : une entrée annonce 1 Ko et en contient
 * 25 Mo. Les tailles décompressées sont réécrites dans l'en-tête local et dans le répertoire central,
 * ce que rien n'empêche une archive hostile de faire. L'import doit arrêter la lecture au 20 Mo
 * comptés, sans croire l'en-tête.
 */

const ENTETE_LOCAL = 0x04034b50;
const ENTREE_CENTRALE = 0x02014b50;
const FIN_CENTRALE = Buffer.from([0x50, 0x4b, 0x05, 0x06]);

/** Réécrit la taille décompressée annoncée dans les en-têtes, sans toucher aux données. */
const mentirSurLaTaille = (archive, annoncee) => {
    const copie = Buffer.from(archive);

    for (let position = 0; position + 30 <= copie.length && copie.readUInt32LE(position) === ENTETE_LOCAL; ) {
        const nom = copie.readUInt16LE(position + 26);
        const extra = copie.readUInt16LE(position + 28);
        // Taille compressée réelle : elle reste juste, c'est le décalage qui compte
        const donnees = copie.readUInt32LE(position + 18);
        copie.writeUInt32LE(annoncee, position + 22);
        position += 30 + nom + extra + donnees;
    }

    const fin = copie.lastIndexOf(FIN_CENTRALE);
    if (fin < 0) throw new Error("Archive sans fin de répertoire central");
    for (let position = copie.readUInt32LE(fin + 16); position + 46 <= fin && copie.readUInt32LE(position) === ENTREE_CENTRALE; ) {
        const nom = copie.readUInt16LE(position + 28);
        const extra = copie.readUInt16LE(position + 30);
        const commentaire = copie.readUInt16LE(position + 32);
        copie.writeUInt32LE(annoncee, position + 24);
        position += 46 + nom + extra + commentaire;
    }
    return copie;
};

/**
 * Construit l'archive piégée.
 * @param {{ chemin?: string, annonce?: number, taille?: number }} options chemin de l'entrée, taille
 *   annoncée dans l'en-tête, taille réellement contenue
 */
export const archiveMenteuse = async ({ chemin = "iia/INF101/sujet.pdf", annonce = 1024, taille = 25 * 1024 * 1024 } = {}) => {
    const zip = new JSZip();
    zip.file(chemin, Buffer.alloc(taille));
    const archive = await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" });
    return mentirSurLaTaille(archive, annonce);
};
