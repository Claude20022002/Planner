import JSZip from "jszip";
import { ErreurMetier } from "../../planning/enseignements.js";
import { TAILLE_MAX_DOCUMENT } from "../fichiers.js";
import { estIgnoree } from "./chemin.js";

/**
 * Lecture d'une archive d'import (BIB-11, plan § 6.4). Chaque entrée est lue **en flux** et ses
 * octets comptés : `async("nodebuffer")` décompresserait l'entrée entière avant tout contrôle, et une
 * bombe ZIP occuperait la mémoire du serveur. La taille annoncée dans l'en-tête de l'archive n'est
 * jamais crue : elle peut mentir.
 *
 * Les entrées sont **rendues une à une** : `parcourirArchive` ne rend pas la liste des contenus, elle
 * appelle `traiter` au fil de la lecture. Le tampon d'une entrée n'est donc retenu que le temps de son
 * dépôt, et le pic mémoire d'un import reste l'archive (20 Mo) plus une entrée (20 Mo), jamais la
 * somme des entrées — remarque du coordinateur sur la relecture de BIB-11.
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
 * Parcourt les entrées utiles de l'archive et confie chacune à `traiter`, l'une après l'autre : c'est
 * ce qui borne la mémoire. Une entrée trop volumineuse ou illisible est refusée sans être confiée. Les
 * entrées ignorées (dossiers, fichiers système, noms cachés) ne sont ni comptées ni lues. Une archive
 * illisible, vide, trop grosse ou trop fournie est refusée en bloc, avant la première lecture.
 * @param {Buffer} archive
 * @param {(fichier: { chemin: string, contenu: Buffer }) => Promise<string | null | undefined>} traiter
 *   range et dépose un fichier ; rend le motif d'un refus, ou rien s'il est accepté
 * @param {(entree: object) => Promise<{ contenu: Buffer } | { motif: string }>} [lire] lecture d'une
 *   entrée, `lireEntree` en production ; le test s'en sert pour observer l'ordre des lectures
 * @returns {Promise<{ refus: { chemin: string, motif: string }[] }>} les refus dus à une entrée
 */
export const parcourirArchive = async (archive, traiter, lire = lireEntree) => {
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

    const refus = [];
    let decompresse = 0;
    let lues = 0;
    for (const entree of entrees) {
        const lu = await lire(entree);
        lues += 1;
        if (lu.motif) {
            refus.push({ chemin: entree.name, motif: lu.motif });
            decompresse += TAILLE_MAX_DOCUMENT;
        } else {
            decompresse += lu.contenu.length;
            const motif = await traiter({ chemin: entree.name, contenu: lu.contenu });
            if (motif) refus.push({ chemin: entree.name, motif });
        }
        // La borne n'est plus qu'une borne de travail : le pic mémoire, lui, ne dépend plus du cumul
        if (decompresse > DECOMPRESSE_MAX) {
            throw new ErreurMetier(`Archive décompressée trop volumineuse : ${enMo(DECOMPRESSE_MAX)} au plus (${lues} fichiers lus)`, 400);
        }
    }
    return { refus };
};
