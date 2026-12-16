import express from "express";
import {
    getEnseignements,
    genererDepuisMaquette,
    fusionner,
    scinder,
    updateEnseignement,
    deleteEnseignement,
    ajouterEnseignant,
    getCandidats,
    modifierService,
    retirerEnseignant,
} from "../controllers/index.js";
import {
    authenticateToken,
    asyncHandler,
    validateGenerationEnseignements,
    validateFusionEnseignements,
    validateEnseignementUpdate,
    validateService,
} from "../middleware/index.js";
import { exigerDroit, exigerPortee } from "../middleware/habilitationMiddleware.js";
import { couplesDeLaFiliereDe, couplesDuCorps } from "../middleware/porteeReferentiel.js";
import { filiereDeLEnseignement, filieresDeLaFusion } from "../services/planning/resolveursFiliere.js";

const router = express.Router();

// Enseignements (composante × groupes) : préparation du semestre (ADM-01, R118 à R127). Le rôle 4
// lit et écrit dans sa portée (la liste est filtrée par le contrôleur) ; la direction, la scolarité,
// la planification et l'observateur lisent par preparation.lire (matrice, avenant des douze rôles).
router.use(authenticateToken);

// Écriture : rôle 4 seulement, et l'enseignement doit être dans sa portée (404 hors portée)
const ecriture = exigerDroit("preparation.ecrire");
const surSaFiliere = exigerPortee("preparation.ecrire", couplesDeLaFiliereDe(filiereDeLEnseignement));

router.get("/", exigerDroit("preparation.lire"), asyncHandler(getEnseignements));
// Sans filière précisée, la génération porte sur toute l'école : la portée école seule l'autorise
router.post("/generer", ecriture, validateGenerationEnseignements, exigerPortee("preparation.ecrire", couplesDuCorps), asyncHandler(genererDepuisMaquette));
router.post("/fusionner", ecriture, validateFusionEnseignements, exigerPortee("preparation.ecrire", couplesDeLaFiliereDe(filieresDeLaFusion)), asyncHandler(fusionner));
router.post("/:id/scinder", ecriture, surSaFiliere, asyncHandler(scinder));
router.put("/:id", ecriture, validateEnseignementUpdate, surSaFiliere, asyncHandler(updateEnseignement));
router.delete("/:id", ecriture, surSaFiliere, asyncHandler(deleteEnseignement));

// Services : enseignants proposés sur l'enseignement (principal ou co-enseignant), rôle 4 dans sa portée
router.get("/:id/candidats", ecriture, surSaFiliere, asyncHandler(getCandidats));
router.post("/:id/enseignants", ecriture, validateService(true), surSaFiliere, asyncHandler(ajouterEnseignant));
router.put("/:id/enseignants/:idUser", ecriture, validateService(false), surSaFiliere, asyncHandler(modifierService));
router.delete("/:id/enseignants/:idUser", ecriture, surSaFiliere, asyncHandler(retirerEnseignant));

export default router;
