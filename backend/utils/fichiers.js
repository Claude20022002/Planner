// Validation commune du type, des octets et des métadonnées des fichiers déposés.
import { ErreurMetier } from "../services/planning/enseignements.js";
import { familleZipOffice } from "./zipOffice.js";
import { familleOleOffice } from "./oleOffice.js";
import { SIGNATURES_MEDIAS } from "./formatsMedias.js";

/**
 * Fichiers déposés par les utilisateurs (pièces jointes d'annonces, énoncés et copies de devoirs),
 * stockés en base : le type annoncé doit correspondre à la signature du contenu, pour qu'un
 * fichier renommé (un exécutable en « .pdf ») soit refusé.
 */

const commencePar = (octets) => (b) => b.length >= octets.length && b.subarray(0, octets.length).equals(Buffer.from(octets));
const pdf = (b) => /^%PDF-[12]\.\d/.test(b.subarray(0, 8).toString("latin1"));
const png = commencePar([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const jpeg = commencePar([0xff, 0xd8, 0xff]);
const webp = (b) => b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP";
export const SIGNATURES = {
    "application/pdf": pdf,
    "image/png": png,
    "image/jpeg": jpeg,
    "image/webp": webp,
    "application/msword": (b) => familleOleOffice(b) === "doc",
    "application/vnd.ms-powerpoint": (b) => familleOleOffice(b) === "ppt",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": (b) => familleZipOffice(b) === "docx",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation": (b) => familleZipOffice(b) === "pptx",
    ...SIGNATURES_MEDIAS,
};

export const TYPES_IMAGES = ["image/png", "image/jpeg", "image/webp"];
export const TYPES_IMAGES_PDF = ["application/pdf", ...TYPES_IMAGES];

/** Normalise la déclaration MIME de l'en-tête HTTP. */
export const normaliserType = (type) => String(type ?? "").split(";")[0].trim().toLowerCase();

/** Un format reconnu mais exclu de l'usage est un dépôt invalide. */
export const statutTypeRefuse = (type) => Object.hasOwn(SIGNATURES, type) ? 400 : 415;

/** Détecte un format dans la liste fermée de l'usage. */
export const detecterType = (contenu, types) =>
    Buffer.isBuffer(contenu) ? types.find((type) => SIGNATURES[type](contenu)) ?? null : null;

/** Nom de fichier sûr : sans chemin ni caractère de contrôle, 200 caractères au plus. */
export const nomSur = (nom) =>
    String(nom ?? "")
        .split(/[\\/]/)
        .pop()
        // eslint-disable-next-line no-control-regex -- les caractères de contrôle sont justement ce qu'on retire
        .replace(/[\u0000-\u001f\u007f"]/g, "")
        .trim()
        .slice(0, 200) || "fichier";

/**
 * Vérifie un fichier reçu en corps brut et renvoie { nom, type_mime, taille, contenu }.
 * @param {{ contenu: Buffer, type: string, nom: string }} fichier
 * @param {{ types: string[], tailleMax: number, libelleTypes: string }} regles
 */
export const verifierFichier = ({ contenu, type, nom }, { types, tailleMax, libelleTypes, tailleLisible = `${tailleMax / 1024 / 1024} Mo` }) => {
    const typeMime = normaliserType(type);
    if (!Buffer.isBuffer(contenu) || !contenu.length) throw new ErreurMetier("Fichier vide", 400);
    if (contenu.length > tailleMax) throw new ErreurMetier(`Fichier : ${tailleLisible} au plus`, 413);
    if (!types.includes(typeMime)) throw new ErreurMetier(`Fichier : ${libelleTypes} seulement`, statutTypeRefuse(typeMime));
    if (!SIGNATURES[typeMime](contenu)) throw new ErreurMetier("Le contenu du fichier ne correspond pas à son type", 400);
    return { nom: nomSur(nom), type_mime: typeMime, taille: contenu.length, contenu };
};

/** En-têtes de téléchargement d'un fichier stocké (toujours en pièce jointe, jamais affiché en ligne). */
export const enTetesTelechargement = (fichier) => ({
    "Content-Type": fichier.type_mime,
    "Content-Length": String(fichier.taille),
    "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(fichier.nom)}`,
    "Cache-Control": "private, no-store",
});
