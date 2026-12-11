// Reconnaissance des paquets Office et lecture bornée des entrées ZIP utilisées par le serveur.
import { inflateRawSync } from "node:zlib";

const SIGNATURE_FIN = 0x06054b50;
const SIGNATURE_ENTREE = 0x02014b50;
const SIGNATURE_LOCALE = 0x04034b50;
const MAX_ENTREES = 4096;
const MAX_DECOMPRESSE = 200 * 1024 * 1024;
const MAX_PAR_ENTREE = 64 * 1024 * 1024;
const MAX_TYPES = 1024 * 1024;
const TYPES = "[Content_Types].xml";

const invalide = () => { throw new Error("Paquet Office illisible"); };

const finDuZip = (octets) => {
    for (let i = octets.length - 22; i >= Math.max(0, octets.length - 65557); i--) {
        if (octets.readUInt32LE(i) === SIGNATURE_FIN && i + 22 + octets.readUInt16LE(i + 20) === octets.length) return i;
    }
    return invalide();
};

const lireEntree = (octets, position, positionCatalogue, finCatalogue) => {
    if (position + 46 > finCatalogue || octets.readUInt32LE(position) !== SIGNATURE_ENTREE) return invalide();
    const tailleNom = octets.readUInt16LE(position + 28);
    const tailleExtra = octets.readUInt16LE(position + 30);
    const tailleCommentaire = octets.readUInt16LE(position + 32);
    const suivante = position + 46 + tailleNom + tailleExtra + tailleCommentaire;
    const locale = octets.readUInt32LE(position + 42);
    const taille = octets.readUInt32LE(position + 24);
    const compressee = octets.readUInt32LE(position + 20);
    const methode = octets.readUInt16LE(position + 10);
    const options = octets.readUInt16LE(position + 8);
    if (!tailleNom || suivante > finCatalogue || locale + 30 > positionCatalogue || octets.readUInt32LE(locale) !== SIGNATURE_LOCALE) return invalide();
    const nom = octets.toString("utf8", position + 46, position + 46 + tailleNom);
    const longueurNomLocal = octets.readUInt16LE(locale + 26);
    const debut = locale + 30 + longueurNomLocal + octets.readUInt16LE(locale + 28);
    if (
        taille > MAX_PAR_ENTREE || debut + compressee > positionCatalogue ||
        (options & 1) || octets.readUInt16LE(position + 34) !== 0 ||
        (methode !== 0 && methode !== 8) || (methode === 0 && taille !== compressee) ||
        octets.readUInt16LE(locale + 6) !== options || octets.readUInt16LE(locale + 8) !== methode ||
        longueurNomLocal !== tailleNom || octets.toString("utf8", locale + 30, locale + 30 + tailleNom) !== nom ||
        nom.includes("\\") || nom.includes("\0") || nom.startsWith("/") ||
        nom.split("/").includes("..") || nom.split("/").includes(".")
    ) return invalide();
    return { nom, taille, compressee, methode, debut, suivante, locale };
};

const catalogue = (octets) => {
    const fin = finDuZip(octets);
    const nombre = octets.readUInt16LE(fin + 10);
    const positionCatalogue = octets.readUInt32LE(fin + 16);
    if (
        !nombre || nombre > MAX_ENTREES || octets.readUInt32LE(fin + 4) !== 0 ||
        octets.readUInt16LE(fin + 8) !== nombre || positionCatalogue + octets.readUInt32LE(fin + 12) !== fin
    ) return invalide();
    const entrees = new Map();
    let position = positionCatalogue;
    let total = 0;
    for (let i = 0; i < nombre; i++) {
        const entree = lireEntree(octets, position, positionCatalogue, fin);
        total += entree.taille;
        if (total > MAX_DECOMPRESSE || entrees.has(entree.nom)) return invalide();
        entrees.set(entree.nom, entree);
        position = entree.suivante;
    }
    if (position !== fin) return invalide();
    const parPosition = [...entrees.values()].sort((a, b) => a.locale - b.locale);
    let finPrecedente = 0;
    for (const entree of parPosition) {
        if (entree.locale < finPrecedente) return invalide();
        finPrecedente = entree.debut + entree.compressee;
    }
    return entrees;
};

const ouvrirEntree = (octets, entree, plafond = MAX_PAR_ENTREE) => {
    if (entree.taille > plafond) return invalide();
    const brut = octets.subarray(entree.debut, entree.debut + entree.compressee);
    const lu = entree.methode === 0 ? brut : inflateRawSync(brut, { maxOutputLength: Math.max(1, entree.taille) });
    if (lu.length !== entree.taille) return invalide();
    return lu;
};

const familles = [
    ["docx", "word/document.xml", "application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"],
    ["pptx", "ppt/presentation.xml", "application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"],
];

/** Détermine la famille à partir du catalogue et du manifeste du paquet, sans extraction sur disque. */
export const familleZipOffice = (octets) => {
    try {
        const entrees = catalogue(octets);
        const type = entrees.get(TYPES);
        if (!type) return null;
        const manifeste = ouvrirEntree(octets, type, MAX_TYPES).toString("utf8");
        const correspondances = familles.filter(([, chemin, mime]) => (
            entrees.get(chemin)?.taille &&
            (manifeste.match(/<(?:[\w.-]+:)?Override\s[^<>]*>/g) ?? []).some((tag) => {
                const attributs = new Map([...tag.matchAll(/\b(PartName|ContentType)\s*=\s*(['"])(.*?)\2/g)].map(([, nom, , valeur]) => [nom, valeur]));
                return attributs.get("PartName") === `/${chemin}` && attributs.get("ContentType") === mime;
            })
        ));
        return correspondances.length === 1 ? correspondances[0][0] : null;
    } catch {
        return null;
    }
};
