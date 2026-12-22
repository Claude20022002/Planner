// Rôle : routes des enseignements (/api/enseignements) : lire, générer, fusionner, scinder et gérer les services des enseignements.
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
import { couplesApresModificationEnseignement, couplesDeLaFiliere, couplesDeLaFusion, couplesDeLEnseignement } from "../middleware/porteeReferentiel.js";

const router = express.Router();

// Préparation du semestre (ADM-01, R118 à R127). Direction, PED et OBS lisent, PED et OBS dans leur portée.
router.use(authenticateToken);

// Écriture : rôle 4 seulement, et l'enseignement doit être dans sa portée (404 hors portée)
const ecriture = exigerDroit("preparation.ecrire");
const portee = (resoudre) => exigerPortee("preparation.ecrire", resoudre);
const surEnseignement = portee(couplesDeLEnseignement);

router.get("/", exigerDroit("enseignements.lire"), asyncHandler(getEnseignements));
// La génération couvre tous les niveaux de la filière ou de l'école.
router.post(
    "/generer", ecriture, validateGenerationEnseignements,
    portee((req) => couplesDeLaFiliere(req.body.id_filiere)), asyncHandler(genererDepuisMaquette),
);
router.post("/fusionner", ecriture, validateFusionEnseignements, portee(couplesDeLaFusion), asyncHandler(fusionner));
router.post("/:id/scinder", ecriture, surEnseignement, asyncHandler(scinder));
router.put("/:id", ecriture, validateEnseignementUpdate, portee(couplesApresModificationEnseignement), asyncHandler(updateEnseignement));
router.delete("/:id", ecriture, surEnseignement, asyncHandler(deleteEnseignement));

// Services : enseignants proposés sur l'enseignement (principal ou co-enseignant), rôle 4 dans sa portée
router.get("/:id/candidats", ecriture, surEnseignement, asyncHandler(getCandidats));
router.post("/:id/enseignants", ecriture, validateService(true), surEnseignement, asyncHandler(ajouterEnseignant));
router.put("/:id/enseignants/:idUser", ecriture, validateService(false), surEnseignement, asyncHandler(modifierService));
router.delete("/:id/enseignants/:idUser", ecriture, surEnseignement, asyncHandler(retirerEnseignant));

export default router;
