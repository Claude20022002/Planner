import { Cours, DocumentBibliotheque, Filiere } from "../../../models/index.js";
import { TYPES_DOCUMENT } from "../../../models/bibliotheque.js";
import { ErreurMetier } from "../../planning/enseignements.js";
import { enregistrerDocument } from "../documents.js";
import { empreinte } from "../fichiers.js";
import { lireArchive } from "./archive.js";
import { analyserChemin } from "./chemin.js";

/**
 * Import d'une archive dans la Bibliothèque (BIB-11, plan § 6.3 à 6.5). Chaque document entre par le
 * service de BIB-05 (`enregistrerDocument`) : les règles du dépôt (signature, 20 Mo, publication
 * directe pour l'administration) restent les siennes. Un refus ne défait pas les autres ; rejouer la
 * même archive ne crée rien, l'idempotence tenant à `origine = import:<sha256 du contenu>`.
 */

const ANNEE_MIN = 2000;
const ANNEE_MAX = 2100;

const anneeConcernee = (annee) => {
    if (annee === undefined || annee === null || annee === "") return null;
    const valeur = Number(annee);
    if (!Number.isInteger(valeur) || valeur < ANNEE_MIN || valeur > ANNEE_MAX) {
        throw new ErreurMetier(`Année concernée : un entier entre ${ANNEE_MIN} et ${ANNEE_MAX}`, 400);
    }
    return valeur;
};

/** Référentiel de l'école : filières et modules, indexés par code en minuscules. */
const lireReferentiel = async () => {
    const [filieres, cours] = await Promise.all([
        Filiere.findAll({ attributes: ["id_filiere", "code_filiere"] }),
        Cours.findAll({ attributes: ["id_cours", "code_cours", "id_filiere"] }),
    ]);
    const parCodeFiliere = new Map(filieres.map((filiere) => [filiere.code_filiere.toLowerCase(), filiere]));
    const parCodeCours = new Map(cours.map((module) => [`${module.id_filiere}|${module.code_cours.toLowerCase()}`, module]));
    return { parCodeFiliere, parCodeCours };
};

/** Le module du référentiel, ou le motif du refus. */
const resoudreCours = (rangement, referentiel) => {
    const filiere = referentiel.parCodeFiliere.get(rangement.codeFiliere.toLowerCase());
    if (!filiere) return { motif: `Filière inconnue : ${rangement.codeFiliere}` };
    const module = referentiel.parCodeCours.get(`${filiere.id_filiere}|${rangement.codeCours.toLowerCase()}`);
    if (!module) return { motif: `Module inconnu dans cette filière : ${rangement.codeCours}` };
    return { id_cours: module.id_cours };
};

/** Vrai si l'école porte déjà un document importé du même contenu. */
const dejaImporte = async (origine) => Boolean(await DocumentBibliotheque.findOne({ where: { origine }, attributes: ["id_document"] }));

/** Dépose un fichier ; rend « cree », « deja_present » ou un motif de refus. */
const deposer = async (fichier, { id_cours, rangement, origine, annee }) => {
    try {
        await enregistrerDocument(
            { id_user: null, role: "admin" },
            { contenu: fichier.contenu, type: rangement.typeMime, nom: rangement.nomFichier },
            { id_cours, type: rangement.type, titre: rangement.titre, annee_concernee: annee, origine }
        );
        return { etat: "cree" };
    } catch (erreur) {
        // Stockage en panne ou non configuré : tout le reste échouerait de la même façon, on s'arrête
        if (typeof erreur?.status === "number" && erreur.status >= 502) throw erreur;
        // Deux imports simultanés : l'index unique de `origine` fait perdre le second, qui compte « déjà présent »
        if (erreur?.name === "SequelizeUniqueConstraintError") return { etat: "deja_present" };
        return { etat: "refus", motif: erreur?.message || "Dépôt impossible" };
    }
};

/**
 * Importe une archive.
 * @param {Buffer} archive corps brut de la requête
 * @param {{ type?: string, annee?: string|number }} options type de repli (`?type=`) et année (`?annee=`)
 * @param {{ id_user: number, role: string }} utilisateur compte qui lance l'import (la trace seulement :
 *   les lignes importées ont un auteur nul, comme BIB-05 le prévoit)
 * @returns {Promise<{ crees: number, deja_presents: number, refus: { chemin: string, motif: string }[] }>}
 */
export const importerArchive = async (archive, { type, annee } = {}, utilisateur) => {
    const anneeValide = anneeConcernee(annee);
    const lu = await lireArchive(archive);
    const refus = [...lu.refus];

    const analyses = lu.fichiers.map((fichier) => ({
        fichier,
        analyse: analyserChemin(fichier.chemin, { typeParDefaut: type, typesAcceptes: TYPES_DOCUMENT }),
    }));

    const aRanger = analyses.filter(({ analyse }) => analyse.rangement);
    for (const { fichier, analyse } of analyses) {
        if (analyse.refus) refus.push({ chemin: fichier.chemin, motif: analyse.refus });
    }

    const referentiel = aRanger.length ? await lireReferentiel() : null;
    let crees = 0;
    let dejaPresents = 0;
    for (const { fichier, analyse } of aRanger) {
        const { rangement } = analyse;
        const cours = resoudreCours(rangement, referentiel);
        if (cours.motif) {
            refus.push({ chemin: fichier.chemin, motif: cours.motif });
            continue;
        }
        const origine = `import:${empreinte(fichier.contenu)}`;
        if (await dejaImporte(origine)) {
            dejaPresents += 1;
            continue;
        }
        const resultat = await deposer(fichier, { id_cours: cours.id_cours, rangement, origine, annee: anneeValide });
        if (resultat.etat === "cree") crees += 1;
        else if (resultat.etat === "deja_present") dejaPresents += 1;
        else refus.push({ chemin: fichier.chemin, motif: resultat.motif });
    }

    // La trace est le journal du serveur : le compte, les nombres, l'horodatage — jamais les noms de fichiers
    console.log(`--> [import-bibliotheque] compte=${utilisateur?.id_user ?? "?"} crees=${crees} deja_presents=${dejaPresents} refuses=${refus.length} le=${new Date().toISOString()}`);
    return { crees, deja_presents: dejaPresents, refus };
};
