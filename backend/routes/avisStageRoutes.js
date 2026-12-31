// Rôle : routes des avis de stage (/api/avis-stage) : lire, publier, retirer les avis et gérer leurs photos.
import express from "express";
import { lireDepot } from "../utils/depotFichier.js";
import { DELAIS_DEPOT, placesRendus } from "../utils/placesDepot.js";
import { authenticateToken } from "../middleware/authMiddleware.js";
import { planification } from "../utils/erreursPlanning.js";
import { avisModifiable, avisPublies, deposerAvis, detailAvis, retirerAvis } from "../services/stages/avis.js";
import { TAILLE_MAX_PHOTO, TYPES_PHOTO, deposerPhoto, lienPhoto } from "../services/stages/photos.js";

/**
 * Avis de stage (STA-03, espace Carrière) :
 *  - GET    /api/avis-stage                      les avis publiés de l'école, 12 par page
 *  - POST   /api/avis-stage                      { company_name, company_city, position, description,
 *                                                  rating, is_paid, year_done, auteur_nomme, consent }
 *  - GET    /api/avis-stage/:id                  un avis publié (retiré : 404)
 *  - PUT    /api/avis-stage/:id/photo            corps brut : png, jpeg ou webp, 2 Mo au plus
 *  - GET    /api/avis-stage/:id/photo            lien signé de 5 minutes, ou 404
 *  - POST   /api/avis-stage/:id/retrait          l'auteur, ou l'administration
 */
const router = express.Router();

router.use(authenticateToken);

const idAvis = (req) => {
    const id = Number(req.params.id);
    return Number.isInteger(id) && id > 0 ? id : -1;
};

router.get("/", planification(async (req, res) => {
    res.json(await avisPublies(req.user, req.query));
}));

router.post("/", planification(async (req, res) => {
    res.status(201).json(await deposerAvis(req.user, req.body ?? {}));
}));

router.get("/:id", planification(async (req, res) => {
    res.json(await detailAvis(req.user, idAvis(req)));
}));

// Portée d'abord, puis une place, puis le corps brut, limité à 2 Mo
const lirePhoto = lireDepot({ types: TYPES_PHOTO, tailleMax: TAILLE_MAX_PHOTO, libelle: "photo de 2 Mo au plus", delaiLecture: DELAIS_DEPOT });
router.put(
    "/:id/photo",
    planification(async (req, _res, next) => {
        await avisModifiable(req.user, idAvis(req));
        next();
    }),
    placesRendus.prendre,
    lirePhoto,
    planification(placesRendus.traiter(async (req, res) => {
        const contenu = Buffer.isBuffer(req.body) ? req.body : null;
        res.json(await deposerPhoto(req.user, idAvis(req), { contenu, type: req.get("Content-Type"), nom: req.query.nom }));
    }))
);

router.get("/:id/photo", planification(async (req, res) => {
    // Un lien signé, valable cinq minutes : aucun cache ne le garde
    res.set("Cache-Control", "private, no-store").json(await lienPhoto(idAvis(req)));
}));

router.post("/:id/retrait", planification(async (req, res) => {
    res.json(await retirerAvis(req.user, idAvis(req)));
}));

export default router;
