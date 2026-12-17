import { TYPES_FICHIER_DOCUMENT } from "../fichiers.js";

/**
 * Règle de rangement d'une archive d'import (BIB-11, plan § 6.2) :
 *   <code filière>/<code module>/<fichier>            le type vient du paramètre ?type=
 *   <code filière>/<code module>/<type>/<fichier>     le troisième niveau donne le type
 * Ce module est pur : il ne lit ni la base ni le disque, et un chemin d'archive est une étiquette,
 * jamais un chemin de fichier. Les codes ne sont pas vérifiés ici : le service d'import les confronte
 * au référentiel de l'école.
 */

/** Extensions acceptées, avec leur type MIME ; chaque valeur existe dans TYPES_FICHIER_DOCUMENT. */
export const MIME_PAR_EXTENSION = {
    pdf: "application/pdf",
    doc: "application/msword",
    docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ppt: "application/vnd.ms-powerpoint",
    pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
};

// Un type dont le MIME ne serait pas accepté par verifierDocument (BIB-05) doit se voir ici, pas en production
if (!Object.values(MIME_PAR_EXTENSION).every((mime) => TYPES_FICHIER_DOCUMENT.includes(mime))) {
    throw new Error("Import : un type MIME de MIME_PAR_EXTENSION n'est pas accepté par la Bibliothèque");
}

/** Fichiers système et noms cachés, ignorés sans refus (le fichier est simplement sauté). */
const NOMS_IGNORES = new Set([".ds_store", "thumbs.db", "desktop.ini"]);

const DOSSIER_IGNORE = "__macosx";

/**
 * Vrai si l'entrée d'archive est ignorée sans refus : dossier, fichier système, nom caché.
 * @param {string} chemin nom de l'entrée dans l'archive, séparé par des « / »
 */
export const estIgnoree = (chemin) => {
    const brut = String(chemin ?? "");
    const morceaux = brut.split("/").filter(Boolean);
    if (brut.endsWith("/") || morceaux.length === 0) return true;
    if (morceaux[0].toLowerCase() === DOSSIER_IGNORE) return true;
    const nom = morceaux[morceaux.length - 1];
    if (NOMS_IGNORES.has(nom.toLowerCase())) return true;
    // Nom caché : fichier ou dossier ; « . » et « .. » ne sont pas cachés, ils sont refusés plus bas
    return morceaux.some((morceau) => morceau.startsWith(".") && morceau !== "." && morceau !== "..");
};

const refus = (motif) => ({ refus: motif });

const extensionDe = (nom) => {
    const point = nom.lastIndexOf(".");
    return point > 0 ? nom.slice(point + 1).toLowerCase() : "";
};

/**
 * Analyse un chemin d'archive.
 * @param {string} chemin nom de l'entrée, séparé par des « / »
 * @param {{ typeParDefaut?: string, typesAcceptes: string[] }} regles type du paramètre ?type= et
 *   valeurs de type autorisées (TYPES_DOCUMENT, lues dans le modèle)
 * @returns {{ ignore: true } | { refus: string } | { rangement: { codeFiliere: string, codeCours: string, type: string, nomFichier: string, titre: string, typeMime: string } }}
 */
export const analyserChemin = (chemin, { typeParDefaut, typesAcceptes }) => {
    if (estIgnoree(chemin)) return { ignore: true };

    const morceaux = String(chemin).split("/").filter(Boolean);
    // Un chemin est une étiquette : « .. » n'est jamais suivi, et n'a rien à faire dans un rangement
    if (morceaux.some((morceau) => morceau === "." || morceau === "..")) return refus("Chemin invalide : « . » ou « .. » n'appartient pas au rangement");
    if (morceaux.length < 3) return refus("Rangement attendu : <filière>/<module>/<fichier>");
    if (morceaux.length > 4) return refus("Rangement trop profond : 4 niveaux au plus");

    const nomFichier = morceaux[morceaux.length - 1];
    const extension = extensionDe(nomFichier);
    const typeMime = MIME_PAR_EXTENSION[extension];
    if (!typeMime) return refus(`Type de fichier non accepté : ${extension ? "." + extension : "sans extension"}`);

    const typeVoulu = morceaux.length === 4 ? morceaux[2] : typeParDefaut;
    if (typeVoulu === undefined || typeVoulu === null || String(typeVoulu).trim() === "") {
        return refus("Type du document absent : un dossier de type, ou le paramètre ?type=");
    }
    const type = String(typeVoulu).trim().toLowerCase();
    if (!typesAcceptes.includes(type)) return refus(`Type inconnu : ${type}`);

    return {
        rangement: {
            codeFiliere: morceaux[0],
            codeCours: morceaux[1],
            type,
            nomFichier,
            titre: nomFichier.slice(0, nomFichier.length - extension.length - 1).trim().slice(0, 200),
            typeMime,
        },
    };
};
