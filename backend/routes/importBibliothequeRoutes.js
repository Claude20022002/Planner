import express from "express";
import { authenticateToken, requireAdmin } from "../middleware/index.js";
import { importerBibliotheque } from "../controllers/importBibliothequeController.js";
import { TAILLE_MAX_ARCHIVE } from "../services/bibliotheque/import/archive.js";

/**
 * Import d'un dossier de documents (BIB-11, plan § 6.1) : corps brut, une seule route.
 *   POST /api/bibliotheque/import?type=cours&annee=2025
 * L'écran d'import est celui de BIB-09 ; cette route lui suffit, et à un opérateur qui dépose
 * l'archive avec l'outil de son poste.
 */
const router = express.Router();

// L'import écrit dans toute la Bibliothèque de l'école : l'administration seulement, jamais un
// enseignant ou un étudiant, même responsable de filière.
router.use(authenticateToken, requireAdmin);

const TYPES_ARCHIVE = ["application/zip", "application/x-zip-compressed"];
const corpsBrut = express.raw({ type: TYPES_ARCHIVE, limit: TAILLE_MAX_ARCHIVE });

/** Traduit l'échec de lecture du corps : 413 au-delà de 20 Mo, 400 si l'archive est illisible. */
const lireArchiveBrute = (req, res, next) =>
    corpsBrut(req, res, (erreur) => {
        if (erreur) {
            const trop = erreur.status === 413;
            return res.status(trop ? 413 : 400).json({
                message: trop ? "Archive trop volumineuse : 20 Mo au plus" : "Archive illisible",
                code: trop ? "TROP_VOLUMINEUX" : "REQUETE_INVALIDE",
            });
        }
        if (!Buffer.isBuffer(req.body)) {
            return res.status(415).json({ message: "Archive attendue : un fichier ZIP (Content-Type application/zip)", code: "TYPE_NON_ACCEPTE" });
        }
        next();
    });

router.post("/", lireArchiveBrute, importerBibliotheque);

export default router;
