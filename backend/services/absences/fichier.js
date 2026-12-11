import crypto from "node:crypto";
import { verifierFichier } from "../../utils/fichiers.js";
import { empreinte } from "../bibliotheque/fichiers.js";
import { deposerObjet, lireObjet, supprimerObjet } from "../bibliotheque/stockage.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { EXTENSIONS, TAILLE_MAX_JUSTIFICATIF, TYPES_JUSTIFICATIF } from "./regles.js";

/**
 * Le fichier d'un justificatif (VSC-03a, plan § 7) : vérifié avant de toucher au stockage, déposé dans
 * MinIO sous une clé aléatoire, relu par le serveur seulement. Aucun lien signé ne le désigne jamais.
 * Aucun nom de fichier n'est reçu ni gardé : celui que voit la scolarité est fabriqué ici.
 */

/**
 * Marqueurs actifs d'un PDF (plan, question 14) : script, lancement, fichier embarqué, action à
 * l'ouverture. Contrôle d'octets, sans antivirus : un PDF dont les objets sont compressés peut
 * encore les cacher, ce que le plan dit (le fichier est de toute façon servi en pièce jointe).
 */
const MARQUEURS_ACTIFS = /\/(JavaScript|JS|Launch|EmbeddedFile|OpenAction|AA|RichMedia)(?![A-Za-z])/;

/** Les noms PDF peuvent s'écrire « /Java#53cript » : on décode les #XX avant de chercher. */
const sansEchappements = (texte) => texte.replace(/#([0-9a-fA-F]{2})/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)));

/** Vrai si le PDF porte un marqueur actif. */
export const pdfActif = (contenu) => MARQUEURS_ACTIFS.test(sansEchappements(contenu.toString("latin1")));

/**
 * Vérifie un fichier reçu en corps brut : type annoncé dans la liste, contenu conforme à sa
 * signature, taille bornée, PDF sans marqueur actif. Rend { type_mime, taille, contenu, empreinte }.
 * @param {{ contenu: Buffer, type: string }} fichier
 */
export const verifierJustificatif = ({ contenu, type } = {}) => {
    const verifie = verifierFichier({ contenu, type, nom: "justificatif" }, { types: TYPES_JUSTIFICATIF, tailleMax: TAILLE_MAX_JUSTIFICATIF, libelleTypes: "PDF, JPEG, PNG ou WebP" });
    if (verifie.type_mime === "application/pdf" && pdfActif(verifie.contenu)) {
        throw new ErreurMetier("Ce PDF contient un élément actif (script ou fichier joint) : enregistrez-le de nouveau sans, ou envoyez une photo", 400, "PDF_ACTIF");
    }
    return { type_mime: verifie.type_mime, taille: verifie.taille, contenu: verifie.contenu, empreinte: empreinte(verifie.contenu) };
};

/** Dépose le fichier vérifié sous une clé aléatoire (sans lien avec l'étudiant) et rend cette clé. */
export const deposerJustificatif = (verifie) => deposerObjet("justificatifs", crypto.randomUUID(), verifie);

/** Retire l'objet (déjà absent : pas une erreur). Lève si le stockage ne répond pas : l'appelant garde alors la ligne. */
export const effacerJustificatif = (cle) => supprimerObjet(cle);

/** Flux du fichier, lu par le serveur. */
export const lireJustificatif = (cle) => lireObjet(cle);

/** Nom sous lequel le fichier est servi : fabriqué, jamais celui que l'étudiant avait. */
export const nomServi = (depot) => `justificatif-${depot.id_justificatif}.${EXTENSIONS[depot.type_mime] ?? "bin"}`;

/** En-têtes de lecture : pièce jointe, aucune mise en cache, aucun affichage en ligne. */
export const enTetesLecture = (depot) => ({
    "Content-Type": depot.type_mime,
    "Content-Length": String(depot.taille),
    "Content-Disposition": `attachment; filename="${nomServi(depot)}"`,
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy": "sandbox",
});
