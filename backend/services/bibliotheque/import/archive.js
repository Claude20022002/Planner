import JSZip from "jszip";
import { ErreurMetier } from "../../planning/enseignements.js";
import { TAILLE_MAX_DOCUMENT } from "../fichiers.js";
import { estIgnoree } from "./chemin.js";

/**
 * Lecture d'une archive d'import (BIB-11, plan § 6.4). Chaque entrée est lue **en flux** et ses
 * octets comptés : `async("nodebuffer")` décompresserait l'entrée entière avant tout contrôle, et une
 * bombe ZIP occuperait la mémoire du serveur. La taille annoncée dans l'en-tête de l'archive n'est
 * jamais crue : elle peut mentir.
 */

export const TAILLE_MAX_ARCHIVE = 20 * 1024 * 1024;
export const ENTREES_MAX = 300;
export const DECOMPRESSE_MAX = 500 * 1024 * 1024;

const MO = 1024 * 1024;
const enMo = (octets) => `${Math.round(octets / MO)} Mo`;

/**
 * Lit une entrée en flux, sans dépasser TAILLE_MAX_DOCUMENT.
 * @returns {Promise<{ contenu: Buffer } | { motif: string }>} le contenu, ou le motif d'un refus
 */
export const lireEntree = (entree) =>
    new Promise((resolve, reject) => {
        const morceaux = [];
        let total = 0;
        let fini = false;
        const flux = entree.nodeStream("nodebuffer");

        const terminer = (resultat) => {
            if (fini) return;
            fini = true;
            resolve(resultat);
        };

        flux.on("data", (morceau) => {
            if (fini) return;
            total += morceau.length;
            if (total > TAILLE_MAX_DOCUMENT) {
                flux.destroy();
                terminer({ motif: "Fichier trop volumineux : 20 Mo au plus" });
                return;
            }
            morceaux.push(morceau);
        });
        flux.on("error", () => {
            if (fini) return;
            fini = true;
            reject(new ErreurMetier("Archive illisible : une entrée n'a pas pu être lue", 400));
        });
        flux.on("end", () => terminer({ contenu: Buffer.concat(morceaux, total) }));
    });

/**
 * Lit l'archive et rend ses fichiers utiles, plus les refus dus à une entrée elle-même (trop
 * volumineuse, illisible). Les entrées ignorées (dossiers, fichiers système, noms cachés) ne sont
 * comptées ni lues. Une archive illisible, vide, trop grosse, trop fournie ou trop décompressée est
 * refusée en bloc.
 * @param {Buffer} archive
 * @returns {Promise<{ fichiers: { chemin: string, contenu: Buffer }[], refus: { chemin: string, motif: string }[] }>}
 */
export const lireArchive = async (archive) => {
    if (!Buffer.isBuffer(archive) || archive.length === 0) throw new ErreurMetier("L'archive est vide", 400);
    if (archive.length > TAILLE_MAX_ARCHIVE) throw new ErreurMetier(`Archive trop volumineuse : ${enMo(TAILLE_MAX_ARCHIVE)} au plus`, 413);

    const zip = await JSZip.loadAsync(archive).catch(() => {
        throw new ErreurMetier("Archive illisible : un fichier ZIP est attendu", 400);
    });
    const entrees = Object.values(zip.files).filter((entree) => !entree.dir && !estIgnoree(entree.name));
    if (entrees.length === 0) throw new ErreurMetier("L'archive ne contient aucun fichier utile", 400);
    if (entrees.length > ENTREES_MAX) {
        throw new ErreurMetier(`Import limité à ${ENTREES_MAX} fichiers par archive : ${entrees.length} trouvés`, 400);
    }

    const fichiers = [];
    const refus = [];
    let decompresse = 0;
    for (const entree of entrees) {
        const lu = await lireEntree(entree);
        if (lu.motif) {
            refus.push({ chemin: entree.name, motif: lu.motif });
            decompresse += TAILLE_MAX_DOCUMENT;
        } else {
            decompresse += lu.contenu.length;
            fichiers.push({ chemin: entree.name, contenu: lu.contenu });
        }
        if (decompresse > DECOMPRESSE_MAX) {
            throw new ErreurMetier(`Archive décompressée trop volumineuse : ${enMo(DECOMPRESSE_MAX)} au plus (${fichiers.length + refus.length} fichiers lus)`, 400);
        }
    }
    return { fichiers, refus };
};
